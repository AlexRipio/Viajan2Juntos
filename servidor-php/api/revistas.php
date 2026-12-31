<?php
// Igual que app/revistas: la lista de carruseles publicados y sus láminas. Una pieza aprobada sale sola al
// llegar su fecha y hora de Madrid (data/revistas.ts).
declare(strict_types=1);
require __DIR__ . '/_comun.php';

function carruseles_publicos(): array
{
    $archivo = archivo_cache('revistas.json');
    $guardada = is_file($archivo) ? json_decode((string) file_get_contents($archivo), true) : null;
    if (is_array($guardada) && time() - filemtime($archivo) < 60) return $guardada;
    try {
        $lista = leer_carruseles();
    } catch (Throwable $e) {
        error_log('revistas: ' . $e->getMessage());
        // Si la base falla, vale lo último que se vio.
        return is_array($guardada) ? $guardada : [];
    }
    guardar_cache($archivo, json_encode($lista, JSON_UNESCAPED_UNICODE));
    return $lista;
}

function leer_carruseles(): array
{
    [$piezas, $decisiones, $planes] = array_map('tabla', redis(
        ['HGETALL', PREFIJO_ESTUDIO . ':piezas'],
        ['HGETALL', PREFIJO_ESTUDIO . ':decisiones'],
        ['HGETALL', PREFIJO_ESTUDIO . ':plan']
    ));
    usort($piezas, static function ($a, $b) { return strcmp($a['subida'], $b['subida']); });
    $ahora = (new DateTime('now', new DateTimeZone('Europe/Madrid')))->format('Y-m-d H:i');
    $lista = [];
    foreach ($piezas as $pieza) {
        $decision = $decisiones[$pieza['id']] ?? null;
        $plan = $planes[$pieza['id']] ?? null;
        $aprobada = $decision && $decision['version'] === $pieza['version'] && $decision['estado'] === 'aprobada';
        if (!$aprobada || empty($plan['fecha']) || empty($plan['hora']) || "{$plan['fecha']} {$plan['hora']}" > $ahora) continue;
        if (!$pieza['datos']) continue; // no es la guía de un destino
        $slug = $pieza['id'];
        foreach (datos_web()['destinos'] as $destino) {
            if ($pieza['id'] === $destino['nombre'] || strpos($pieza['id'], $destino['nombre'] . '-') === 0) {
                $slug = $destino['slug'];
                break;
            }
        }
        if (in_array($slug, array_column($lista, 'slug'), true)) continue;
        $precios = '';
        foreach ($pieza['datos'] as $dato) {
            if (preg_match('/precios? vistos?/iu', $dato['nota'])) { $precios = $dato['valor']; break; }
        }
        $lista[] = [
            'slug' => $slug,
            'id' => $pieza['id'],
            'version' => $pieza['version'],
            'nombre' => preg_replace_callback('/(^|\s)\p{L}/u', static function ($m) { return mb_strtoupper($m[0]); }, mb_strtolower($pieza['titulo'])),
            'subtitulo' => preg_replace('/^carrusel de tiktok\s*·\s*/iu', '', $pieza['subtitulo']),
            'laminas' => array_column($pieza['laminas'], 'alt'),
            'precios' => $precios,
        ];
    }
    return $lista;
}

if (!isset($_GET['id'])) responder(carruseles_publicos());

$id = (string) $_GET['id'];
$version = (string) ($_GET['version'] ?? '');
$n = (int) ($_GET['n'] ?? 0);
// La regla se comprueba en cada imagen, no solo en la lista. Lo que no esté en ella no llega a tocar el disco.
$publica = false;
foreach (carruseles_publicos() as $c) {
    if ($c['id'] === $id && $c['version'] === $version && $n >= 1 && $n <= count($c['laminas'])) $publica = true;
}
if (!$publica) responder(['error' => 'No encontrado'], 404);

$archivo = archivo_cache("lamina-$id-$version-$n");
$lamina = is_file($archivo) ? json_decode((string) file_get_contents($archivo), true) : null;
if (!$lamina) {
    try {
        $guardada = redis(['HGET', PREFIJO_ESTUDIO . ":laminas:$id:$version", (string) $n])[0];
    } catch (Throwable $e) {
        error_log('revistas: ' . $e->getMessage());
        responder(['error' => 'Falta la base de datos'], 503);
    }
    if (!$guardada) responder(['error' => 'No encontrado'], 404);
    $lamina = json_decode($guardada, true);
    guardar_cache($archivo, $guardada);
}
header('Content-Type: ' . $lamina['tipo']);
header('Cache-Control: public, max-age=300');
echo base64_decode($lamina['base64']);
