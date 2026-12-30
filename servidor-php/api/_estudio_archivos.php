<?php
// Igual que data/estudio-envios.ts y data/estudio-clips.ts, con los archivos en la carpeta privada del alojamiento:
// las fotos y los vídeos que manda el equipo, que se recogen cada hora y se borran de aquí, y los vídeos montados
// que esperan el visto bueno. Los topes evitan llenar el servidor aunque nadie recoja nada.
declare(strict_types=1);

const MB = 1000000;
const CLASES_ENVIO = [
    'foto' => ['archivo' => 15 * MB, 'aLaVez' => 150 * MB],
    'video' => ['archivo' => 150 * MB, 'aLaVez' => 750 * MB],
];
const MAX_CLIP = 15 * MB;
const CLIPS_OCUPADO = 75 * MB;
/** Con menos sitio que este en el disco no se admite nada: lo comparten más webs. */
const DISCO_LIBRE = 3000 * MB;
/** Se sube a trozos: así no depende de lo que el alojamiento admita de una vez, y un corte no obliga a empezar. */
const TROZO = 8 * MB;
/** Lo que vale una dirección, y lo que se espera después por si la subida empezó justo al final. */
const VALE = 3600;
const TIPOS_ENVIO = [
    'jpg' => ['foto', 'image/jpeg'], 'jpeg' => ['foto', 'image/jpeg'], 'png' => ['foto', 'image/png'], 'webp' => ['foto', 'image/webp'],
    'heic' => ['foto', 'image/heic'], 'heif' => ['foto', 'image/heif'],
    'mp4' => ['video', 'video/mp4'], 'm4v' => ['video', 'video/x-m4v'], 'mov' => ['video', 'video/quicktime'], 'webm' => ['video', 'video/webm'], '3gp' => ['video', 'video/3gpp'],
];

class SinSitio extends RuntimeException {}

/* ---------- Archivos y direcciones de un rato ---------- */

/** `ruta` es siempre «envios/…» o «clips/…», escrita aquí. */
function archivo_privado(string $ruta): string
{
    $archivo = carpeta_privada() . "/$ruta";
    if (!is_dir(dirname($archivo))) @mkdir(dirname($archivo), 0700, true);
    return $archivo;
}

function firma_archivo(string $que, string $ruta, int $caduca, int $bytes): string
{
    return hash_hmac('sha256', "archivo:$que:$ruta:$caduca:$bytes", secreto());
}

/** Vale solo para ese archivo, para subirlo o para bajarlo, y con ese tamaño como máximo. */
function direccion(string $que, string $ruta, int $bytes): string
{
    $caduca = time() + VALE;
    $local = preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/', $_SERVER['HTTP_HOST'] ?? '') === 1;
    return ($local ? 'http' : 'https') . "://{$_SERVER['HTTP_HOST']}/estudio/archivo/$ruta?" . http_build_query([
        'que' => $que, 'caduca' => $caduca, 'bytes' => $bytes, 'firma' => firma_archivo($que, $ruta, $caduca, $bytes),
    ]);
}

/** Sube un trozo o entrega el archivo. La dirección firmada es el permiso. */
function archivo_firmado(string $metodo, string $ruta): void
{
    $que = $metodo === 'PUT' ? 'subir' : 'bajar';
    [$caduca, $bytes] = [entero($_GET['caduca'] ?? null, PHP_INT_MAX), entero($_GET['bytes'] ?? null, PHP_INT_MAX)];
    $firma = $_GET['firma'] ?? '';
    $vale = in_array($metodo, ['PUT', 'GET'], true) && ($_GET['que'] ?? '') === $que && $caduca > time() && is_string($firma)
        && preg_match('#^(envios|clips)/[A-Za-z0-9-]+\.[a-z0-9]+$#D', $ruta) && hash_equals(firma_archivo($que, $ruta, $caduca, $bytes), $firma);
    if (!$vale) no_encontrado();
    if ($metodo === 'PUT') recibir_trozo($ruta, $bytes, entero($_GET['desde'] ?? 0, PHP_INT_MAX));
    entregar($ruta);
}

function recibir_trozo(string $ruta, int $bytes, int $desde): void
{
    @set_time_limit(300);
    $archivo = archivo_privado($ruta);
    $salida = fopen("$archivo.parte", 'c+b');
    $entrada = fopen('php://input', 'rb');
    if (!$salida || !$entrada || !flock($salida, LOCK_EX)) throw new RuntimeException('No se puede guardar el archivo');
    // Si un trozo se repite tras un corte, sustituye a lo que hubiera desde ahí.
    if ($desde > fstat($salida)['size']) fallo('Falta un trozo anterior', 409);
    ftruncate($salida, $desde);
    fseek($salida, $desde);
    $llegado = stream_copy_to_stream($entrada, $salida, $bytes - $desde + 1);
    fflush($salida);
    $total = $desde + (int) $llegado;
    if ($total > $bytes) {
        ftruncate($salida, 0);
        fallo('Pesa más de lo pedido', 413);
    }
    fclose($salida);
    if ($total === $bytes && !rename("$archivo.parte", $archivo)) throw new RuntimeException('No se puede guardar el archivo');
    contestar(['guardado' => $total]);
}

/** Con Range: los móviles piden los vídeos a trozos y Safari no los reproduce de otra manera. */
function entregar(string $ruta): void
{
    $archivo = archivo_privado($ruta);
    if (!is_file($archivo)) no_encontrado();
    $total = filesize($archivo);
    [$desde, $hasta] = [0, $total - 1];
    if (preg_match('/^bytes=(\d*)-(\d*)$/D', $_SERVER['HTTP_RANGE'] ?? '', $r) && $r[1] . $r[2] !== '') {
        if ($r[1] === '') $desde = max(0, $total - (int) $r[2]);
        else {
            $desde = (int) $r[1];
            if ($r[2] !== '') $hasta = min($hasta, (int) $r[2]);
        }
        if ($desde > $hasta) {
            http_response_code(416);
            header("Content-Range: bytes */$total");
            exit;
        }
        http_response_code(206);
        header("Content-Range: bytes $desde-$hasta/$total");
    }
    header('Content-Type: ' . (TIPOS_ENVIO[pathinfo($ruta, PATHINFO_EXTENSION)][1] ?? 'application/octet-stream'));
    header('Content-Length: ' . ($hasta - $desde + 1));
    header('Accept-Ranges: bytes');
    header('Cache-Control: private, max-age=3600');
    @set_time_limit(600);
    while (ob_get_level()) ob_end_clean();
    $entrada = fopen($archivo, 'rb');
    fseek($entrada, $desde);
    for ($quedan = $hasta - $desde + 1; $quedan > 0 && !feof($entrada) && !connection_aborted(); $quedan -= strlen($trozo)) {
        echo $trozo = (string) fread($entrada, min(262144, $quedan));
        flush();
    }
    exit;
}

/** Tamaño de lo guardado, o -1 si no ha llegado entero. */
function tamano(string $ruta): int
{
    clearstatcache();
    $archivo = archivo_privado($ruta);
    return is_file($archivo) ? filesize($archivo) : -1;
}

function borrar_archivo(string $ruta): void
{
    foreach (['', '.parte'] as $fin) if (is_file(archivo_privado($ruta) . $fin)) unlink(archivo_privado($ruta) . $fin);
}

function cabe_en_el_disco(int $bytes): bool { return (float) @disk_free_space(carpeta_privada()) - $bytes > DISCO_LIBRE; }

/* ---------- Fotos y vídeos que manda el equipo ---------- */

function leer_envios(): array { return array_values(mapa(orden('HGETALL', clave('envios')))); }
function leer_envio(string $id): ?array { return valor(orden('HGET', clave('envios'), $id)); }
function guardar_envio(array $envio): void { orden('HSET', clave('envios'), $envio['id'], a_json($envio)); }
/** Un `reservado` ocupa sitio igual que un `recibido`: puede estar subiendo. */
function ocupa(array $envio): bool { return in_array($envio['estado'], ['reservado', 'recibido'], true); }

/** La siguiente recogida: una por hora, al minuto 13, de 8 a 23 en Madrid. Se deja un cuarto de hora para copiar. */
function proxima_recogida(): int
{
    $cuando = intdiv(time(), 3600) * 3600 + 13 * 60;
    while ($cuando <= time() || (int) (new DateTime("@$cuando"))->setTimezone(new DateTimeZone('Europe/Madrid'))->format('G') < 8) $cuando += 3600;
    return $cuando + 17 * 60;
}

/** Cuántos archivos caben seguro, aunque todos pesen lo máximo. */
function cupo(array $envios): array
{
    $cupo = [];
    foreach (CLASES_ENVIO as $clase => ['archivo' => $archivo, 'aLaVez' => $aLaVez]) {
        $suyos = array_filter($envios, static function ($e) use ($clase) { return $e['clase'] === $clase && ocupa($e); });
        $quedan = cabe_en_el_disco($archivo) ? max(0, intdiv($aLaVez - array_sum(array_column($suyos, 'bytes')), $archivo)) : 0;
        $cupo[$clase] = ['quedan' => $quedan, 'tope' => intdiv($aLaVez, $archivo), 'archivo' => $archivo]
            + ($quedan ? [] : ['vuelve' => gmdate('Y-m-d\TH:i:s', proxima_recogida()) . '.000Z']);
    }
    return $cupo;
}

function fecha_de(int $milisegundos): string { return gmdate('Y-m-d\TH:i:s', intdiv($milisegundos, 1000)) . sprintf('.%03dZ', $milisegundos % 1000); }

function ver_envios(): array
{
    $envios = leer_envios();
    $mandados = array_filter($envios, static function ($e) { return empty($e['oculto']) && in_array($e['estado'], ['recibido', 'recogido'], true); });
    $mandados = array_slice(ordenar($mandados, static function ($a, $b) { return $b['pedido'] <=> $a['pedido']; }), 0, 30);
    return ['cupo' => cupo($envios), 'mandados' => array_map(static function ($e) {
        return array_intersect_key($e, array_flip(['id', 'autor', 'nombre', 'clase', 'nota', 'estado'])) + ['fecha' => fecha_de($e['pedido'])];
    }, $mandados)];
}

/** Aparta el sitio y da un permiso que solo vale para ese archivo, con ese tamaño como máximo. */
function pedir_permiso(string $autor, string $nombre, int $bytes, string $nota): void
{
    $extension = strtolower(pathinfo($nombre, PATHINFO_EXTENSION));
    [$clase, $tipo] = TIPOS_ENVIO[$extension];
    $envio = [
        'id' => nuevo_id(), 'autor' => $autor, 'clase' => $clase, 'nombre' => $nombre, 'tipo' => $tipo, 'bytes' => $bytes, 'nota' => $nota,
        'pedido' => (int) (microtime(true) * 1000), 'estado' => 'reservado', 'bajado' => 0,
    ];
    $envio['ruta'] = "envios/{$envio['id']}.$extension";
    $cabe = de_uno_en_uno(static function () use ($envio, $clase) {
        $envios = leer_envios();
        if (!cupo($envios)[$clase]['quedan']) return false;
        guardar_envio($envio);
        // Lo de hace más de un mes ya no sale en la lista.
        foreach ($envios as $uno) if (!ocupa($uno) && $uno['pedido'] < $envio['pedido'] - 30 * 86400000) orden('HDEL', clave('envios'), $uno['id']);
        return true;
    });
    if (!$cabe) contestar(['error' => 'No queda sitio', 'motivo' => 'lleno'] + ver_envios(), 409);
    contestar(['id' => $envio['id'], 'tipo' => $tipo, 'url' => direccion('subir', $envio['ruta'], $bytes), 'trozo' => TROZO]);
}

/** Comprueba que ha llegado entero. */
function confirmar_envio(string $id): bool
{
    $envio = leer_envio($id);
    if (!$envio || $envio['estado'] === 'perdido') return false;
    if ($envio['estado'] !== 'reservado') return true;
    if (tamano($envio['ruta']) !== $envio['bytes']) return false;
    guardar_envio(['estado' => 'recibido'] + $envio);
    return true;
}

/** Lo que espera a que lo recojan. De paso resuelve los que se quedaron a medias. */
function por_recoger(): array
{
    $listos = [];
    foreach (leer_envios() as $envio) {
        if ($envio['estado'] === 'reservado' && $envio['pedido'] < (time() - 2 * VALE) * 1000) {
            $entero = tamano($envio['ruta']) === $envio['bytes'];
            if (!$entero) borrar_archivo($envio['ruta']);
            $envio['estado'] = $entero ? 'recibido' : 'perdido';
            guardar_envio($envio);
        }
        if ($envio['estado'] === 'recibido') $listos[] = $envio;
    }
    return ['envios' => ordenar($listos, static function ($a, $b) { return $a['pedido'] <=> $b['pedido']; })];
}

/** Lo que pide scripts/estudio.mjs de cada envío. */
function admin_envio(string $metodo, string $id, ?array $c): void
{
    $envio = leer_envio($id);
    $estado = $envio['estado'] ?? '';
    if ($metodo === 'POST' && $estado === 'recibido') contestar(['url' => direccion('bajar', $envio['ruta'], $envio['bytes']), 'bytes' => $envio['bytes']]);
    if ($metodo === 'PATCH' && $estado === 'recogido') {
        guardar_envio(['oculto' => true] + $envio);
        contestar(['oculto' => true]);
    }
    if ($metodo === 'DELETE') {
        // Hay que decir cuánto mide la copia: si no coincide, no se toca.
        if ($estado !== 'recibido' || ($c['bytes'] ?? null) !== $envio['bytes']) fallo('La copia no coincide', 409);
        borrar_archivo($envio['ruta']);
        guardar_envio(['estado' => 'recogido'] + $envio);
        contestar(['borrado' => true]);
    }
    no_encontrado();
}

/* ---------- Vídeos montados por aprobar ---------- */

function leer_clips(): array { return mapa(orden('HGETALL', clave('clips'))); }

/** Da permiso para subir esa versión, sin contar la que va a sustituir. */
function subir_clip(string $id, string $version, int $bytes): string
{
    if ($bytes > MAX_CLIP) throw new SinSitio('El vídeo pasa de ' . intdiv(MAX_CLIP, MB) . ' MB');
    $otros = leer_clips();
    unset($otros["$id:$version"]);
    if (array_sum(array_column($otros, 'bytes')) + $bytes > CLIPS_OCUPADO || !cabe_en_el_disco($bytes)) throw new SinSitio('No caben más vídeos: borra alguno que ya haya salido');
    $ruta = "clips/$id-$version.mp4";
    orden('HSET', clave('clips'), "$id:$version", a_json(['id' => $id, 'version' => $version, 'bytes' => $bytes, 'ruta' => $ruta]));
    return direccion('subir', $ruta, $bytes);
}

function clip_subido(string $id, string $version): ?array
{
    $clip = valor(orden('HGET', clave('clips'), "$id:$version"));
    return $clip && tamano($clip['ruta']) === $clip['bytes'] ? $clip : null;
}

/** Borra los de esa pieza, menos la versión que se queda. */
function limpiar_clips(string $id, string $menos = ''): void
{
    foreach (leer_clips() as $campo => $clip) {
        if ($clip['id'] !== $id || $clip['version'] === $menos) continue;
        borrar_archivo($clip['ruta']);
        orden('HDEL', clave('clips'), $campo);
    }
}
