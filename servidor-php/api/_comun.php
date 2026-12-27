<?php
// Lo que comparten los archivos de /api en un servidor sin Node.js. PHP 7.4 o superior.
declare(strict_types=1);

function carpeta_privada(): string
{
    return getenv('V2J_PRIVADO') ?: dirname(rtrim($_SERVER['DOCUMENT_ROOT'], '/')) . '/v2j-privado';
}

function config(string $clave): string
{
    static $datos = null;
    if ($datos === null) {
        $archivo = carpeta_privada() . '/config.php';
        $datos = is_file($archivo) ? require $archivo : [];
    }
    return (string) ($datos[$clave] ?? '');
}

function responder($datos, int $estado = 200, string $cache = 'no-store'): void
{
    http_response_code($estado);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: ' . $cache);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function archivo_cache(string $nombre): string
{
    $carpeta = carpeta_privada() . '/cache';
    if (!is_dir($carpeta)) @mkdir($carpeta, 0700, true);
    return $carpeta . '/' . $nombre;
}

function guardar_cache(string $archivo, string $contenido): void
{
    $provisional = $archivo . '.' . bin2hex(random_bytes(4));
    if (@file_put_contents($provisional, $contenido) !== false) @rename($provisional, $archivo);
}

/** Datos de la propia web que hacen falta aquí. Los escribe scripts/web-estatica.mjs. */
function datos_web(): array
{
    return json_decode(file_get_contents(__DIR__ . '/_datos.json'), true);
}
