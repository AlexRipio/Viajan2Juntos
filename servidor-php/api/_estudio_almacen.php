<?php
// Igual que data/estudio-store.ts y data/estudio-actividad.ts: lo que guarda la app de revisión, con las mismas
// claves y el mismo formato.
declare(strict_types=1);

const AUTORES = ['Alex', 'Andrea'];
const ESTADOS_IDEA = ['recibida', 'en-marcha', 'hecha', 'mas-adelante'];
const WEB = 'web';
const IDEAS = 'ideas';
const CALENDARIO = 'calendario';
const VIDEOS = 'videos';
const VOTOS = ['me-gusta', 'no', 'cambios'];
const APARTADAS = ['mas-adelante', 'descartada'];
const GUARDA_AVISOS = 90 * 24 * 60 * 60;
const MAX_POR_DIA = 3;
const MAX_LAMINAS = 35;
const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'];
const CADUCIDAD_BORRADOR = 24 * 60 * 60;

function clave(string ...$partes): string { return PREFIJO_ESTUDIO . ':' . implode(':', $partes); }

/** Como JSON.stringify. */
function a_json($datos): string
{
    return json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_LINE_TERMINATORS | JSON_THROW_ON_ERROR);
}

function ahora_iso(): string { return (new DateTime('now', new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s.v\Z'); }

function es_video(?string $id): bool { return strpos((string) $id, 'video-') === 0; }
/** Vídeos montados que se aprueban como un álbum. */
function es_clip(string $id): bool { return strpos($id, 'clip-') === 0; }
/** Lo que no es una pieza: ninguna puede llamarse así. */
function reservado(string $id): bool { return in_array($id, [WEB, IDEAS, CALENDARIO, VIDEOS], true) || es_video($id); }

function id_valido(string $id): bool { return preg_match('/^[a-z0-9][a-z0-9-]{0,59}$/D', $id) === 1; }
function version_valida(string $v): bool { return preg_match('/^[a-f0-9]{8,64}$/D', $v) === 1; }
function hora_valida($h): bool { return is_string($h) && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D', $h) === 1; }
function fecha_valida($f): bool
{
    return is_string($f) && preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $f, $p) === 1 && checkdate((int) $p[2], (int) $p[3], (int) $p[1]);
}
function leer_autor($valor): ?string { return in_array($valor, AUTORES, true) ? $valor : null; }

/** Ordena sin mover los empates, que en PHP 7.4 sí se mueven. */
function ordenar(array $lista, callable $comparar): array
{
    $pares = [];
    foreach (array_values($lista) as $i => $uno) $pares[] = [$i, $uno];
    usort($pares, static function ($a, $b) use ($comparar) { return $comparar($a[1], $b[1]) ?: $a[0] <=> $b[0]; });
    return array_column($pares, 1);
}

/** Lo que llega de Redis: JSON o, en las fechas y los nombres, el texto tal cual. */
function valor(?string $crudo)
{
    if ($crudo === null) return null;
    $leido = json_decode($crudo, true);
    return $leido === null ? ($crudo === 'null' ? null : $crudo) : $leido;
}

function mapa(?array $plana): array
{
    $mapa = [];
    for ($i = 0; $i + 1 < count($plana ?? []); $i += 2) $mapa[$plana[$i]] = valor($plana[$i + 1]);
    return $mapa;
}

/** Una sola orden. */
function orden(...$partes) { return redis($partes)[0]; }

/* ---------- Lectura ---------- */

/** Una decisión solo vale para la versión que se vio al tomarla. */
function decision_vigente(array $pieza, ?array $decision): array
{
    return $decision && $decision['version'] === $pieza['version']
        ? $decision
        : ['estado' => 'pendiente', 'version' => $pieza['version'], 'fecha' => '', 'mensaje' => ''];
}

function ultimo(array $lista, callable $vale): ?array
{
    foreach (array_reverse($lista) as $uno) if ($vale($uno)) return $uno;
    return null;
}

/** El aviso vale hasta que se decide sobre la pieza o se pide otro cambio. */
function hecho_vigente(array $decision, array $hilo, ?string $fecha): ?array
{
    $nota = ultimo($hilo, static function ($m) { return $m['de'] === 'equipo'; });
    if (!$fecha || $decision['estado'] !== 'pendiente' || ($nota && $nota['fecha'] > $fecha)) return null;
    return ['fecha' => $fecha];
}

function leer_hilo(string $id): array { return array_map('valor', orden('LRANGE', clave('hilo', $id), '0', '-1')); }

function por_subtitulo(string $a, string $b): int
{
    static $orden = null;
    if ($orden === null) $orden = class_exists('Collator') ? new Collator('en_US') : false;
    return $orden ? (int) $orden->compare($a, $b) : strcasecmp($a, $b);
}

/** Todo lo que se revisa. */
function leer_piezas(): array
{
    [$piezas, $estilos, $decisiones, $planes, $hechos, $anteriores, $vistos, $dias] = array_map('mapa', redis(
        ['HGETALL', clave('piezas')], ['HGETALL', clave('estilos')], ['HGETALL', clave('decisiones')], ['HGETALL', clave('plan')],
        ['HGETALL', clave('hechos')], ['HGETALL', clave('anteriores')], ['HGETALL', clave('vistos')], ['HGETALL', clave('dias')]
    ));
    $ids = array_merge(array_column($piezas, 'id'), array_column($estilos, 'id'), [WEB, IDEAS]);
    $respuestas = redis(...array_map(static function ($id) { return ['LRANGE', clave('hilo', $id), '0', '-1']; }, $ids));
    $hilos = [];
    foreach ($ids as $i => $id) $hilos[$id] = array_map('valor', $respuestas[$i]);

    [$videos, $hashtags] = array_map('valor', redis(['GET', clave('videos')], ['GET', clave('hashtags')]));

    $completas = [];
    foreach ($piezas as $pieza) {
        $id = $pieza['id'];
        $decision = decision_vigente($pieza, $decisiones[$id] ?? null);
        $completas[] = array_merge($pieza, [
            'etiquetas' => $hashtags[$id] ?? $pieza['etiquetas'],
            'decision' => $decision,
            'hilo' => $hilos[$id],
            'plan' => $planes[$id] ?? null,
            'hecho' => hecho_vigente($decision, $hilos[$id], $hechos[$id] ?? null),
            'anterior' => $anteriores[$id] ?? null,
        ]);
    }
    $muestras = [];
    foreach ($estilos as $estilo) {
        $muestras[] = array_merge($estilo, ['decision' => decision_vigente($estilo, $decisiones[$estilo['id']] ?? null), 'hilo' => $hilos[$estilo['id']]]);
    }
    return [
        'piezas' => ordenar($completas, static function ($a, $b) { return strcmp($a['subida'], $b['subida']); }),
        'estilos' => ordenar($muestras, static function ($a, $b) { return por_subtitulo($a['subtitulo'], $b['subtitulo']); }),
        'web' => $hilos[WEB],
        'ideas' => $hilos[IDEAS],
        'videos' => $videos,
        'vistos' => $vistos,
        'dias' => $dias,
    ];
}

function leer_pieza(string $id): ?array { return valor(orden('HGET', clave('piezas'), $id)); }

/** Una pieza o un estilo: lo que admite notas y decisiones. */
function leer_ficha(string $id): ?array
{
    [$pieza, $estilo] = redis(['HGET', clave('piezas'), $id], ['HGET', clave('estilos'), $id]);
    return valor($pieza ?? $estilo);
}

/* ---------- Conversaciones ---------- */

/** Un UUID, como randomUUID. */
function nuevo_id(): string
{
    $azar = random_bytes(16);
    $azar[6] = chr(ord($azar[6]) & 0x0f | 0x40);
    $azar[8] = chr(ord($azar[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($azar), 4));
}

function anadir_mensaje(string $id, array $datos): array
{
    $mensaje = ['id' => nuevo_id()] + $datos + ['fecha' => ahora_iso()];
    redis(['RPUSH', clave('hilo', $id), a_json($mensaje)], ['LTRIM', clave('hilo', $id), $id === IDEAS ? '-2000' : '-200', '-1']);
    return $mensaje;
}

function leer_videos(): ?array { return valor(orden('GET', clave('videos'))); }

/** Corregir los textos no la convierte en nueva; añadir ideas, sí. */
function guardar_videos(array $videos): void
{
    $anterior = leer_videos();
    $conocidas = array_column($anterior['ideas'] ?? [], null, 'id');
    $nuevas = array_diff(array_column($videos['ideas'], 'id'), array_keys($conocidas));
    foreach ($videos['ideas'] as &$idea) {
        $nueva = isset($conocidas[$idea['id']]) ? $conocidas[$idea['id']]['nueva'] ?? null : $anterior !== null;
        if ($nueva !== null) $idea['nueva'] = $nueva;
    }
    unset($idea);
    $videos['subida'] = $anterior && !$nuevas ? $anterior['subida'] : ahora_iso();
    orden('SET', clave('videos'), a_json($videos));
}

function existe_idea(string $idea): bool
{
    if (es_video($idea)) {
        $videos = leer_videos();
        return $videos && in_array($idea, array_merge([$videos['pregunta']['id']], array_column($videos['ideas'], 'id')), true);
    }
    foreach (leer_hilo(IDEAS) as $m) if ($m['id'] === $idea && empty($m['sobre'])) return true;
    return false;
}

/** Al deshacer se retira la nota, salvo que ya se haya seguido hablando después. */
function retirar_ultimo_mensaje(string $id, string $mensaje): void
{
    $crudo = orden('LRANGE', clave('hilo', $id), '-1', '-1')[0] ?? null;
    if ($mensaje !== '' && $crudo !== null && valor($crudo)['id'] === $mensaje) orden('LREM', clave('hilo', $id), '-1', $crudo);
}

/** Si la decisión salió de uno de esos mensajes, la pieza vuelve a estar por revisar. */
function retirar_mensajes(string $id, array $mensajes): int
{
    [$crudos, $decision] = redis(['LRANGE', clave('hilo', $id), '0', '-1'], ['HGET', clave('decisiones'), $id]);
    $sobran = array_values(array_filter($crudos, static function ($c) use ($mensajes) { return in_array(valor($c)['id'], $mensajes, true); }));
    if (!$sobran) return 0;
    $ordenes = array_map(static function ($c) use ($id) { return ['LREM', clave('hilo', $id), '1', $c]; }, $sobran);
    $origen = valor($decision)['mensaje'] ?? '';
    if ($origen !== '' && in_array($origen, array_map(static function ($c) { return valor($c)['id']; }, $sobran), true)) {
        $ordenes[] = ['HDEL', clave('decisiones'), $id];
    }
    redis(...$ordenes);
    return count($sobran);
}

/* ---------- Calendario ---------- */

/** Devuelve null si ese día ya tiene el máximo de publicaciones. */
function guardar_plan(string $id, array $plan): ?array
{
    return de_uno_en_uno(static function () use ($id, $plan) { return poner_plan($id, $plan); });
}

function poner_plan(string $id, array $plan): ?array
{
    $planes = mapa(orden('HGETALL', clave('plan')));
    $anterior = $planes[$id] ?? null;
    unset($planes[$id]);
    $ocupan = array_filter($planes, static function ($otro) use ($plan) { return $otro['fecha'] === $plan['fecha']; });
    $otroDia = ($anterior['fecha'] ?? null) !== $plan['fecha'];
    if ($otroDia && count($ocupan) >= MAX_POR_DIA) return null;
    $ordenes = [['HSET', clave('plan'), $id, a_json($plan)]];
    // Un día que cambia deja de estar listo: hay que volver a mirarlo.
    if ($otroDia || $anterior['hora'] !== $plan['hora']) {
        $ordenes[] = array_merge(['HDEL', clave('dias'), $plan['fecha']], $anterior ? [$anterior['fecha']] : []);
    }
    redis(...$ordenes);
    return $plan;
}

function quitar_plan(string $id): void
{
    $anterior = valor(orden('HGET', clave('plan'), $id));
    if ($anterior) redis(['HDEL', clave('plan'), $id], ['HDEL', clave('dias'), $anterior['fecha']]);
}

/* ---------- Piezas ---------- */

function guardar_lamina(string $id, string $version, int $n, string $tipo, string $contenido): void
{
    $clave = clave('laminas', $id, $version);
    orden('HSET', $clave, (string) $n, a_json(['tipo' => $tipo, 'base64' => base64_encode($contenido)]));
    // Si la pieza no llega a completarse, caducan solas.
    if ((leer_ficha($id)['version'] ?? null) !== $version) orden('EXPIRE', $clave, (string) CADUCIDAD_BORRADOR);
}

/** Devuelve false si todavía falta por subir alguna lámina. */
function guardar_pieza(array $pieza): bool
{
    $clave = clave('laminas', $pieza['id'], $pieza['version']);
    $lista = clave(isset($pieza['tipo']) ? 'estilos' : 'piezas');
    [$subidas, $anterior] = redis(['HKEYS', $clave], ['HGET', $lista, $pieza['id']]);
    if (array_diff(array_map('strval', range(1, count($pieza['laminas']))), array_map('strval', $subidas))) return false;
    $anterior = valor($anterior);
    $misma = $anterior && $anterior['version'] === $pieza['version'];
    if ($misma) $pieza['subida'] = $anterior['subida']; // volver a subir lo mismo no la convierte en nueva
    $ordenes = [['PERSIST', $clave], ['HSET', $lista, $pieza['id'], a_json($pieza)]];
    if ($anterior && !$misma) $ordenes[] = ['DEL', clave('laminas', $pieza['id'], $anterior['version'])];
    redis(...$ordenes);
    return true;
}

function borrar_pieza(string $id): void
{
    $pieza = leer_ficha($id);
    quitar_plan($id);
    $ordenes = [['DEL', clave('hilo', $id)]];
    foreach (['piezas', 'estilos', 'hechos', 'anteriores', 'decisiones'] as $lista) $ordenes[] = ['HDEL', clave($lista), $id];
    $ordenes[] = array_merge(['HDEL', clave('vistos')], array_map(static function ($autor) use ($id) { return "$autor:$id"; }, AUTORES));
    if ($pieza) $ordenes[] = ['DEL', clave('laminas', $id, $pieza['version'])];
    redis(...$ordenes);
}

/* ---------- Lo que hace Andrea ---------- */

/** Solo la hora, la acción y la pieza. Se borra a los 90 días. */
const ACTIVIDAD_SEGUNDOS = 90 * 24 * 60 * 60;
const APUNTADA = 'Andrea';

/** Nunca estropea lo que se estaba haciendo: si no se puede apuntar, se pierde el apunte. */
function apuntar(?string $autor, string $que, array $detalle = []): void
{
    if ($autor !== APUNTADA) return;
    $ahora = (int) (microtime(true) * 1000);
    try {
        redis(
            ['ZADD', clave('actividad'), (string) $ahora, a_json(['cuando' => ahora_iso(), 'que' => $que] + $detalle)],
            ['ZREMRANGEBYSCORE', clave('actividad'), '0', (string) ($ahora - ACTIVIDAD_SEGUNDOS * 1000)],
            ['EXPIRE', clave('actividad'), (string) ACTIVIDAD_SEGUNDOS]
        );
    } catch (Throwable $e) {
        error_log('actividad: ' . $e->getMessage());
    }
}

/** Lo apuntado y, de antes de que hubiera registro, lo que ya tenía fecha: notas y vistos buenos. */
function leer_actividad(): array
{
    $guardados = array_map('valor', orden('ZRANGE', clave('actividad'), '0', '-1'));
    $todo = leer_piezas();
    $desde = gmdate('Y-m-d\TH:i:s', time() - ACTIVIDAD_SEGUNDOS) . '.000Z';
    $primero = $guardados[0]['cuando'] ?? '9';
    $antiguos = [];
    $notas = static function (array $hilo, string $que, string $id) use (&$antiguos): void {
        foreach ($hilo as $m) if (($m['autor'] ?? null) === APUNTADA) $antiguos[] = ['cuando' => $m['fecha'], 'que' => $que, 'id' => $id];
    };
    foreach (array_merge($todo['piezas'], $todo['estilos']) as $p) {
        $notas($p['hilo'], 'nota', $p['id']);
        $d = $p['decision'];
        if (($d['autor'] ?? null) === APUNTADA && $d['estado'] === 'aprobada') {
            $antiguos[] = ['cuando' => $d['fecha'], 'que' => ($p['tipo'] ?? '') === 'estilo' ? 'elige' : 'aprueba', 'id' => $p['id']];
        }
    }
    $notas($todo['web'], 'web', WEB);
    $notas($todo['ideas'], 'idea', IDEAS);
    $antiguos = array_filter($antiguos, static function ($s) use ($primero) { return $s['cuando'] < $primero; });
    $lista = array_filter(array_merge($antiguos, $guardados), static function ($s) use ($desde) { return $s['cuando'] > $desde; });
    return ordenar($lista, static function ($a, $b) { return strcmp($a['cuando'], $b['cuando']); });
}
