<?php
// Lo que comparten los archivos de /api en un servidor sin Node.js. PHP 7.4 o superior.
declare(strict_types=1);
require_once __DIR__ . '/_base.php';

const PREFIJO_ESTUDIO = 'viajan2juntos:estudio:v1';

function carpeta_privada(): string
{
    // Las tareas programadas no tienen DOCUMENT_ROOT: la web está una carpeta por encima.
    $web = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/') ?: dirname(__DIR__);
    return getenv('V2J_PRIVADO') ?: dirname($web) . '/v2j-privado';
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

/** Firma las sesiones. Se crea sola en la carpeta privada; al borrarla se cierran todas. */
function secreto(): string
{
    $archivo = carpeta_privada() . '/secreto';
    if (!is_file($archivo)) {
        $f = @fopen($archivo, 'x');
        if ($f) {
            @chmod($archivo, 0600);
            fwrite($f, bin2hex(random_bytes(32)));
            fclose($f);
        }
    }
    $secreto = (string) @file_get_contents($archivo);
    if (strlen($secreto) !== 64) throw new RuntimeException('No se puede guardar el secreto de las sesiones');
    return $secreto;
}

function responder($datos, int $estado = 200, string $cache = 'no-store'): void
{
    http_response_code($estado);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: ' . $cache);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Una fila por campo de cada clave. HGETALL llega como lista plana: campo, valor, campo, valor. */
function tabla(?array $plana): array
{
    $tabla = [];
    for ($i = 0; $i + 1 < count($plana ?? []); $i += 2) $tabla[$plana[$i]] = json_decode($plana[$i + 1], true);
    return $tabla;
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
