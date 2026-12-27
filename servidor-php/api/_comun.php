<?php
// Lo que comparten los archivos de /api en un servidor sin Node.js. PHP 7.4 o superior.
declare(strict_types=1);

const PREFIJO_ESTUDIO = 'viajan2juntos:estudio:v1';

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

/** Varias órdenes de Redis en un solo viaje. Lanza si algo falla. */
function redis(array ...$ordenes): array
{
    if (config('redis_url') === '' || config('redis_token') === '') throw new RuntimeException('Redis no está configurado');
    $c = curl_init(rtrim(config('redis_url'), '/') . '/pipeline');
    curl_setopt_array($c, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($ordenes, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . config('redis_token'), 'Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
    ]);
    $cuerpo = curl_exec($c);
    $estado = curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    curl_close($c);
    $respuestas = is_string($cuerpo) ? json_decode($cuerpo, true) : null;
    if ($estado !== 200 || !is_array($respuestas)) throw new RuntimeException("Redis: $estado");
    return array_map(static function ($r) {
        if (!is_array($r) || isset($r['error'])) throw new RuntimeException('Redis: orden rechazada');
        return $r['result'];
    }, $respuestas);
}

/** HGETALL llega como lista plana: clave, valor, clave, valor. */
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
