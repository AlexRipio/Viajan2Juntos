<?php
// Igual que app/api/newsletter/route.ts.
declare(strict_types=1);
require __DIR__ . '/_comun.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder(['ok' => false], 405);

try {
    $clave = 'viajan2juntos:rate:newsletter:' . $_SERVER['REMOTE_ADDR'];
    [, $intentos] = redis(['SET', $clave, '0', 'EX', 600, 'NX'], ['INCR', $clave]);
    if ($intentos > 5) responder(['ok' => false, 'message' => 'Demasiados intentos seguidos. Prueba en unos minutos.'], 429);

    $cuerpo = json_decode((string) file_get_contents('php://input', false, null, 0, 100000), true);
    $cuerpo = is_array($cuerpo) ? $cuerpo : [];
    $correo = is_string($cuerpo['email'] ?? null) ? mb_strtolower(trim($cuerpo['email'])) : '';
    if (strlen($correo) > 254 || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/u', $correo)) {
        responder(['ok' => false, 'message' => 'Ese correo no parece válido.'], 400);
    }
    $origen = ($cuerpo['source'] ?? '') === 'costa-rica-updates' ? 'costa-rica-updates' : 'costa-rica-packing';
    $lista = is_array($cuerpo['pendingItems'] ?? null) ? $cuerpo['pendingItems'] : [];
    $lista = array_slice(array_values(array_filter($lista, static function ($cosa) {
        return is_array($cosa) && is_string($cosa['text'] ?? null) && is_string($cosa['category'] ?? null);
    })), 0, 80);
    $numero = static function ($n): string { return is_int($n) ? (string) $n : '0'; };

    redis(
        ['SADD', 'viajan2juntos:subscribers:v1', $correo],
        ['HSET', 'viajan2juntos:subscriber:' . $correo,
            'email', $correo,
            'source', $origen,
            'pendingItems', json_encode($lista, JSON_UNESCAPED_UNICODE),
            'skippedCount', $numero($cuerpo['skippedCount'] ?? 0),
            'packedCount', $numero($cuerpo['packedCount'] ?? 0),
            'updatedAt', gmdate('Y-m-d\TH:i:s.000\Z')]
    );
    responder(['ok' => true, 'message' => $origen === 'costa-rica-packing'
        ? 'Listo. Hemos guardado tu lista pendiente para enviártela cuando activemos los avisos por email.'
        : 'Perfecto. Te avisaremos cuando publiquemos nuevos itinerarios o ampliemos esta guía.']);
} catch (Throwable $e) {
    error_log('newsletter: ' . $e->getMessage());
    responder(['ok' => false, 'message' => 'Ahora mismo no podemos guardar el correo. Inténtalo más tarde.'], 503);
}
