<?php
// Igual que app/api/vuelos/route.ts: ahí está explicado de dónde salen los precios y por qué estos márgenes.
declare(strict_types=1);
require __DIR__ . '/_comun.php';

const HORAS_GUARDADO = 3;

function es_fecha($texto): bool
{
    return is_string($texto) && preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $texto, $m) && checkdate((int) $m[2], (int) $m[3], (int) $m[1]);
}
function sumar(string $fecha, int $dias): string { return gmdate('Y-m-d', strtotime("$fecha UTC") + $dias * 86400); }
function entre(string $a, string $b): int { return (int) round((strtotime("$b UTC") - strtotime("$a UTC")) / 86400); }

/** Todas las consultas a la vez; lo ya preguntado hace poco sale del disco. */
function pedir(array $consultas): array
{
    $respuestas = [];
    $varias = curl_multi_init();
    $abiertas = [];
    foreach ($consultas as $i => [$desde, $hasta, $ida, $vuelta]) {
        $q = http_build_query(['origin' => $desde, 'destination' => $hasta, 'departure_at' => $ida, 'return_at' => $vuelta, 'one_way' => 'false', 'currency' => 'eur', 'market' => 'es', 'sorting' => 'price', 'limit' => 300]);
        $archivo = archivo_cache('vuelos-' . sha1($q));
        if (is_file($archivo) && time() - filemtime($archivo) < HORAS_GUARDADO * 3600) {
            $respuestas[$i] = file_get_contents($archivo);
            continue;
        }
        $c = curl_init((getenv('V2J_AVIASALES') ?: 'https://api.travelpayouts.com') . "/aviasales/v3/prices_for_dates?$q");
        curl_setopt_array($c, [CURLOPT_HTTPHEADER => ['X-Access-Token: ' . config('travelpayouts')], CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6, CURLOPT_ENCODING => '']);
        curl_multi_add_handle($varias, $c);
        $abiertas[$i] = [$c, $archivo];
    }
    do {
        curl_multi_exec($varias, $quedan);
        if ($quedan) curl_multi_select($varias);
    } while ($quedan);
    foreach ($abiertas as $i => [$c, $archivo]) {
        $estado = curl_getinfo($c, CURLINFO_RESPONSE_CODE);
        if ($estado === 200) guardar_cache($archivo, $respuestas[$i] = (string) curl_multi_getcontent($c));
        else error_log("Aviasales Data API: $estado");
        curl_multi_remove_handle($varias, $c);
    }
    $vistos = [];
    foreach ($consultas as $i => [$desde]) {
        $r = json_decode($respuestas[$i] ?? '', true);
        if (empty($r['success']) || !is_array($r['data'] ?? null)) continue;
        foreach ($r['data'] as $b) {
            $ida = substr((string) ($b['departure_at'] ?? ''), 0, 10);
            $vuelta = substr((string) ($b['return_at'] ?? ''), 0, 10);
            $enlace = (string) ($b['link'] ?? '');
            if (!(($b['price'] ?? 0) > 0) || !es_fecha($ida) || !es_fecha($vuelta) || strpos($enlace, '/search/') !== 0) continue;
            $vistos[] = ['desde' => $desde, 'precio' => (int) ceil($b['price']), 'ida' => $ida, 'vuelta' => $vuelta, 'escalas' => max($b['transfers'] ?? 0, $b['return_transfers'] ?? 0), 'enlace' => "https://www.aviasales.com$enlace"];
        }
    }
    return $vistos;
}

/** Lo guardado que ya no vale no se acumula. */
function limpiar_cache(): void
{
    if (random_int(1, 50) !== 1) return;
    foreach (glob(archivo_cache('vuelos-*')) ?: [] as $viejo) {
        if (time() - filemtime($viejo) > HORAS_GUARDADO * 3600) @unlink($viejo);
    }
}

[$desde, $hasta, $ida, $vuelta] = array_map(static function ($k) { return is_string($_GET[$k] ?? null) ? $_GET[$k] : ''; }, ['desde', 'hasta', 'ida', 'vuelta']);
$hoy = gmdate('Y-m-d');
$web = datos_web();
// Solo desde nuestras salidas y a aeropuertos que existen: esto no es una puerta abierta a la API.
$conocido = $desde !== $hasta && isset($web['origenes'][$desde]) && in_array($hasta, $web['aeropuertos'], true);
if (!$conocido || !es_fecha($ida) || !es_fecha($vuelta) || $vuelta <= $ida || entre($ida, $vuelta) > 60 || $ida < sumar($hoy, -1) || $ida > sumar($hoy, 400)) {
    responder(['error' => 'Datos no válidos'], 400);
}
if (config('travelpayouts') === '') responder(new stdClass());

$meses = static function (string $fecha) use ($hoy): array {
    $lista = array_unique(array_map(static function ($n) use ($fecha) { return substr(sumar($fecha, $n), 0, 7); }, [-14, 0, 14]));
    return array_filter($lista, static function ($m) use ($hoy) { return $m >= substr($hoy, 0, 7); });
};
$consultas = [];
foreach ($web['origenes'][$desde] as $origen) {
    if ($origen === $hasta) continue;
    $consultas[] = [$origen, $hasta, $ida, $vuelta];
    if ($origen !== $desde) {
        $consultas[] = [$origen, $hasta, substr($ida, 0, 7), substr($vuelta, 0, 7)];
        continue;
    }
    foreach ($meses($ida) as $a) foreach ($meses($vuelta) as $b) if ($b >= $a) $consultas[] = [$origen, $hasta, $a, $b];
}
[$margen, $holgura] = entre($ida, $vuelta) >= 8 ? [14, 4] : [7, 1];
$vistos = array_values(array_filter(pedir($consultas), static function ($v) use ($hoy, $ida, $vuelta, $margen, $holgura) {
    return $v['ida'] > $hoy && abs(entre($ida, $v['ida'])) <= $margen && abs(entre($v['ida'], $v['vuelta']) - entre($ida, $vuelta)) <= $holgura;
}));
limpiar_cache();
responder(['vistos' => $vistos], 200, 'public, max-age=600');
