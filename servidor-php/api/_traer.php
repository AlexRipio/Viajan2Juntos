<?php
// Trae a este servidor todo lo que guarda la app en Vercel: la base, los vídeos por aprobar y los datos de la zona
// familiar. En Vercel solo lee. Se puede repetir: la última vez manda, y las láminas que ya están no se vuelven a pedir.
//
//   php _traer.php llave    crea la llave de la copia en la carpeta privada y dice su huella, que es lo que va en el código
//   php _traer.php          copia y comprueba
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && isset($_SERVER['REQUEST_METHOD'])) exit;
require __DIR__ . '/_comun.php';
require __DIR__ . '/_estudio_almacen.php';
ini_set('memory_limit', '512M');

$privada = carpeta_privada();
if (!is_dir($privada)) mkdir($privada, 0700, true);
$llave = "$privada/llave-copia";
if (($argv[1] ?? '') === 'llave') {
    if (!is_file($llave)) {
        touch($llave);
        chmod($llave, 0600);
        file_put_contents($llave, bin2hex(random_bytes(32)));
    }
    exit(hash('sha256', (string) file_get_contents($llave)) . "\n");
}

// Con los avisos en marcha, esta ya es la app de verdad: copiar encima borraría lo que se haya hecho en ella.
if (is_file("$privada/en-marcha")) exit("Esta app ya está en uso: no se copia nada encima\n");

function pedir(string $url, string $destino = '', bool $propia = true): ?array
{
    global $llave;
    for ($intento = 1; ; $intento++) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 300, CURLOPT_FAILONERROR => true,
            CURLOPT_HTTPHEADER => $propia ? ['Authorization: Bearer ' . file_get_contents($llave)] : []]);
        $f = $destino === '' ? null : fopen($destino, 'wb');
        if ($f) curl_setopt($c, CURLOPT_FILE, $f);
        $r = curl_exec($c);
        if ($f) fclose($f);
        if ($r !== false) return $f ? null : json_decode($r, true);
        if ($intento === 3) throw new RuntimeException('No contesta: ' . curl_error($c));
        sleep(2 * $intento);
    }
}

const ESCRIBIR = ['string' => 'SET', 'hash' => 'HSET', 'list' => 'RPUSH', 'set' => 'SADD', 'zset' => 'ZADD'];
$origen = (getenv('V2J_ORIGEN') ?: 'https://viajan2juntos.vercel.app') . '/estudio/admin/copia';
$indice = pedir($origen);
if (empty($indice['claves'])) throw new RuntimeException('Vercel no ha dado la lista');

// Las láminas no cambian dentro de una versión: con tenerlas todas basta.
$campos = static function (string $clave): array { $c = redis(['HKEYS', $clave])[0]; sort($c); return $c; };
$traidas = 0;
foreach ($indice['claves'] as $una) {
    ['clave' => $clave, 'tipo' => $tipo] = $una;
    if (!isset(ESCRIBIR[$tipo])) throw new RuntimeException("Tipo sin copiar: $tipo");
    if (isset($una['campos'])) {
        sort($una['campos']);
        if ($campos($clave) === $una['campos']) continue;
        redis(['DEL', $clave]);
        foreach ($una['campos'] as $campo) {
            redis(['HSET', $clave, $campo, pedir($origen . '?' . http_build_query(['clave' => $clave, 'campo' => $campo]))['valor']]);
        }
    } else {
        $valor = (array) pedir($origen . '?' . http_build_query(['clave' => $clave]))['valor'];
        // En los conjuntos ordenados Redis dice miembro y puntuación, y se escriben al revés.
        if ($tipo === 'zset') $valor = array_merge(...array_map('array_reverse', array_chunk($valor, 2)));
        redis(['DEL', $clave], array_merge([ESCRIBIR[$tipo], $clave], $valor));
    }
    if ($una['caduca'] > 0) redis(['EXPIRE', $clave, (string) max(1, intdiv($una['caduca'], 1000))]);
    $traidas++;
}
// Lo que ya no está allí se quita también de aquí.
$sobran = array_diff(consulta('SELECT DISTINCT clave FROM datos')->fetchAll(PDO::FETCH_COLUMN), array_column($indice['claves'], 'clave'));
foreach ($sobran as $clave) redis(['DEL', $clave]);

// Los vídeos: en Vercel los envíos se llamaban «material/…».
foreach ($indice['archivos'] as ['ruta' => $ruta, 'url' => $url, 'bytes' => $bytes]) {
    $archivo = "$privada/" . preg_replace('#^material/#', 'envios/', $ruta);
    if (is_file($archivo) && filesize($archivo) === $bytes) continue;
    if (!is_dir(dirname($archivo))) mkdir(dirname($archivo), 0700, true);
    pedir($url, "$archivo.parte", false);
    clearstatcache();
    if (filesize("$archivo.parte") !== $bytes) throw new RuntimeException("Ha llegado incompleto: $ruta");
    rename("$archivo.parte", $archivo);
}
foreach (mapa(redis(['HGETALL', clave('envios')])[0]) as $id => $envio) {
    redis(['HSET', clave('envios'), (string) $id, a_json(['ruta' => preg_replace('#^material/#', 'envios/', $envio['ruta'])] + $envio)]);
}
touch("$privada/familia.json");
chmod("$privada/familia.json", 0600);
file_put_contents("$privada/familia.json", a_json($indice['familia']));

$filas = consulta('SELECT count(DISTINCT clave) FROM datos')->fetchColumn();
echo "Copiado: $traidas claves nuevas o puestas al día, $filas en total de " . count($indice['claves']) . ', ' . count($indice['archivos']) . " vídeos o fotos\n";
echo 'Piezas: ', count(leer_piezas()['piezas']), "\n";
