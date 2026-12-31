<?php
// La zona familiar y el panel para actualizar el viaje. Igual que app/familia, app/acceso, app/actualizar y sus API.
// Las páginas están en api/_privado/ y solo salen por aquí; lo privado, en v2j-privado/familia.json.
declare(strict_types=1);
require __DIR__ . '/_comun.php';

const COOKIE_FAMILIA = 'v2j_private_session';
const COOKIE_EDITOR = 'v2j_editor_session';
// La misma huella que data/family-auth.ts.
const HUELLA_FAMILIA = 'ef1233a0bdff8b48e1e72865c7a85ad715f3a14a48ae6b13be5fb87e895a004b';
const ESTADO = 'viajan2juntos:live-state:v1';
const ESTADOS_VIAJE = ['home', 'on-plan', 'safe', 'driving', 'delayed', 'changed', 'hotel', 'offline'];
/** Los campos de texto y su largo máximo. */
const TEXTOS = [
    'tripName' => 80, 'tripSlug' => 80, 'timeZone' => 80, 'timeZoneLabel' => 60, 'currentPlace' => 100, 'currentActivity' => 180, 'nextActivity' => 180,
    'nextTime' => 60, 'message' => 500, 'hotelName' => 120, 'hotelPhone' => 40, 'hotelUrl' => 300, 'flightNumber' => 40, 'flightUrl' => 300,
];

function privado(string $campo)
{
    static $datos = null;
    if ($datos === null) $datos = json_decode((string) @file_get_contents(carpeta_privada() . '/familia.json'), true) ?: [];
    return $datos[$campo] ?? null;
}

function llave_familia(string $llave): bool
{
    $otra = privado('llave');
    return hash_equals(HUELLA_FAMILIA, hash('sha256', $llave)) || ($otra && hash_equals($otra, $llave));
}

function es_familia(): bool { return is_string($_COOKIE[COOKIE_FAMILIA] ?? null) && llave_familia($_COOKIE[COOKIE_FAMILIA]); }

/** La sesión del panel va firmada con la propia clave: al cambiarla se cierra. */
function sesion_editor(): string { return hash_hmac('sha256', 'viajan2juntos-mobile-editor', secreto() . (privado('editor')['huella'] ?? '')); }
function es_editor(): bool { return privado('editor') && is_string($_COOKIE[COOKIE_EDITOR] ?? null) && hash_equals(sesion_editor(), $_COOKIE[COOKIE_EDITOR]); }

function clave_editor(string $clave): bool
{
    $editor = privado('editor');
    return $editor && hash_equals($editor['huella'], hash_pbkdf2('sha256', $clave, $editor['sal'], 210000));
}

function poner(string $cookie, string $valor, string $sitio): void
{
    $local = preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/', $_SERVER['HTTP_HOST'] ?? '') === 1;
    setcookie($cookie, $valor, ['expires' => $valor === '' ? 1 : time() + 365 * 86400, 'path' => '/', 'secure' => !$local, 'httponly' => true, 'samesite' => $sitio]);
}

function ir_a(string $ruta): void
{
    header('Cache-Control: private, no-store');
    header('Referrer-Policy: no-referrer');
    header("Location: $ruta", true, 303);
    exit;
}

function pagina(string $nombre, int $estado = 200): void
{
    http_response_code($estado);
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: private, no-store');
    readfile($estado === 404 ? dirname(__DIR__) . '/404.html' : __DIR__ . "/_privado/$nombre.html");
    exit;
}

function de_inicio(): array { return datos_web()['viaje']; }

function leer_estado(): array
{
    $guardado = json_decode(redis(['GET', ESTADO])[0] ?? 'null', true);
    $estado = array_merge(de_inicio(), is_array($guardado) ? $guardado : []);
    // La ubicación deja de darse cuando caduca.
    if ($estado['locationExpiresAt'] && strtotime($estado['locationExpiresAt']) <= time()) $estado['latitude'] = $estado['longitude'] = $estado['locationExpiresAt'] = null;
    return $estado;
}

function guardar_estado(array $c): array
{
    $inicio = de_inicio();
    $corto = static function ($valor, int $max): string { return is_string($valor) ? mb_substr(trim($valor), 0, $max) : ''; };
    $grados = static function ($n, int $max) { return is_numeric($n) && abs((float) $n) <= $max ? (float) $n : null; };
    $estado = ['version' => 1, 'active' => !empty($c['active']), 'status' => in_array($c['status'] ?? null, ESTADOS_VIAJE, true) ? $c['status'] : $inicio['status']];
    foreach (TEXTOS as $campo => $max) $estado[$campo] = $corto($c[$campo] ?? null, $max);
    foreach (['tripName', 'timeZone', 'timeZoneLabel'] as $campo) if ($estado[$campo] === '') $estado[$campo] = $inicio[$campo];
    $estado += [
        'latitude' => $grados($c['latitude'] ?? null, 90), 'longitude' => $grados($c['longitude'] ?? null, 180),
        'locationExpiresAt' => $corto($c['locationExpiresAt'] ?? null, 40) ?: null, 'updatedAt' => gmdate('Y-m-d\TH:i:s.000\Z'),
    ];
    redis(['SET', ESTADO, json_encode($estado, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
    return leer_estado();
}

function limite(string $que, int $veces, int $segundos): bool
{
    $clave = "viajan2juntos:rate:$que:{$_SERVER['REMOTE_ADDR']}";
    return redis(['SET', $clave, '0', 'EX', $segundos, 'NX'], ['INCR', $clave])[1] <= $veces;
}

function de_esta_web(): bool { return parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST) === parse_url('//' . $_SERVER['HTTP_HOST'], PHP_URL_HOST); }

$ruta = trim((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
$metodo = $_SERVER['REQUEST_METHOD'] === 'HEAD' ? 'GET' : $_SERVER['REQUEST_METHOD'];
header('X-Robots-Tag: noindex, nofollow, noarchive');
try {
    if ($metodo === 'GET' && preg_match('#^(familia/)?acceso/([^/]+)$#D', $ruta, $m)) {
        $llave = rawurldecode($m[2]);
        if (!llave_familia($llave)) pagina('', 404);
        poner(COOKIE_FAMILIA, $llave, 'Lax');
        ir_a(($_GET['viaje'] ?? '') === 'estrasburgo' ? '/familia/estrasburgo' : '/familia/viajes');
    }
    switch ("$metodo $ruta") {
        case 'GET familia':
            if (es_familia()) ir_a('/familia/viajes');
            pagina('', 404);
            // no break
        case 'GET familia/viajes':
        case 'GET familia/directo':
        case 'GET familia/costa-rica-2026':
            if (!es_familia()) ir_a('/familia');
            pagina(basename($ruta));
            // no break
        case 'GET familia/estrasburgo':
            if (!es_familia() || !privado('estrasburgo')) pagina('', 404);
            pagina('estrasburgo');
            // no break
        case 'GET actualizar':
            pagina('actualizar'); // no lleva nada privado: pregunta si hay sesión
            // no break
        case 'GET api/familia/state':
            if (!es_familia()) responder(['error' => 'No autorizado'], 401);
            responder(leer_estado() + ['estrasburgo' => (bool) privado('estrasburgo')]);
            // no break
        case 'GET api/familia/estrasburgo':
            if (!es_familia() || !privado('estrasburgo')) responder(['error' => 'No autorizado'], 401);
            responder(privado('estrasburgo'));
            // no break
        case 'GET api/editor/state':
            if (!es_editor()) responder(['error' => 'No autorizado'], 401);
            responder(leer_estado() + ['enlace' => 'https://viajan2juntos.es/familia' . (privado('llave') ? '/acceso/' . rawurlencode(privado('llave')) : '')]);
            // no break
        case 'PUT api/editor/state':
            if (!es_editor() || !de_esta_web()) responder(['error' => 'No autorizado'], 401);
            responder(guardar_estado(json_decode((string) file_get_contents('php://input'), true) ?: []));
            // no break
        case 'POST api/editor/login':
            if (!limite('editor-login', 6, 900) || !clave_editor((string) ($_POST['password'] ?? ''))) ir_a('/actualizar?error=1');
            poner(COOKIE_EDITOR, sesion_editor(), 'Strict');
            ir_a('/actualizar');
            // no break
        case 'POST api/editor/logout':
            poner(COOKIE_EDITOR, '', 'Strict');
            ir_a('/actualizar');
            // no break
        case 'POST api/familia/logout':
            poner(COOKIE_FAMILIA, '', 'Strict');
            ir_a('/');
    }
    pagina('', 404);
} catch (Throwable $e) {
    error_log('familia: ' . $e->getMessage());
    responder(['error' => 'Ahora mismo no se puede abrir. Prueba en un rato.'], 503);
}
