<?php
// La app de revisión, las revistas, el formulario de correo y la zona familiar siguen en Vercel. Se piden desde
// aquí para que conserven su dirección en viajan2juntos.es: los avisos del móvil y el acceso directo van unidos
// a ella. No guarda nada en el disco. PHP 7.4 o superior.
declare(strict_types=1);

const VERCEL = 'https://viajan2juntos.vercel.app';
const PERMITIDAS = '#^/(estudio|revistas|familia|acceso|actualizar|api/(newsletter|familia|editor)|_next/static)(/|\?|$)#D';
const DE_IDA = ['accept', 'accept-encoding', 'accept-language', 'authorization', 'content-type', 'cookie', 'if-none-match', 'if-modified-since', 'range', 'user-agent'];
const DE_VUELTA = ['content-type', 'content-encoding', 'content-length', 'content-range', 'accept-ranges', 'cache-control', 'etag', 'last-modified', 'vary', 'set-cookie', 'location',
    'x-content-type-options', 'referrer-policy', 'x-frame-options', 'permissions-policy', 'strict-transport-security', 'content-security-policy', 'x-robots-tag'];

$ruta = $_SERVER['REQUEST_URI'];
if (!preg_match(PERMITIDAS, $ruta) || strpos($ruta, '..') !== false) {
    http_response_code(404);
    exit;
}
$propia = 'https://' . $_SERVER['HTTP_HOST'];

$ida = ['Expect:'];
foreach (DE_IDA as $nombre) {
    $variable = strtoupper(strtr($nombre, '-', '_'));
    $valor = $_SERVER["HTTP_$variable"] ?? $_SERVER["REDIRECT_HTTP_$variable"] ?? $_SERVER[$variable] ?? '';
    if ($valor !== '') $ida[] = "$nombre: $valor";
}
// La app solo acepta cambios que salgan de su propia web: se traduce la nuestra, y ninguna otra.
$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origen !== '') $ida[] = 'Origin: ' . ($origen === $propia ? VERCEL : $origen);

$c = curl_init(VERCEL . $ruta);
$metodo = $_SERVER['REQUEST_METHOD'];
$empezado = false;
curl_setopt_array($c, [
    CURLOPT_CUSTOMREQUEST => $metodo,
    CURLOPT_HTTPHEADER => $ida,
    CURLOPT_NOBODY => $metodo === 'HEAD',
    CURLOPT_CONNECTTIMEOUT => 8,
    CURLOPT_TIMEOUT => 90,
    CURLOPT_HEADERFUNCTION => static function ($c, string $linea) use ($propia): int {
        if (preg_match('#^HTTP/\S+ (\d{3})#', $linea, $m)) http_response_code((int) $m[1]);
        $partes = explode(':', $linea, 2);
        if (count($partes) === 2 && in_array(strtolower($partes[0]), DE_VUELTA, true)) {
            header($partes[0] . ':' . rtrim(stripos($partes[0], 'location') === 0 ? str_replace(VERCEL, $propia, $partes[1]) : $partes[1]), stripos($partes[0], 'set-cookie') !== 0);
        }
        return strlen($linea);
    },
    CURLOPT_WRITEFUNCTION => static function ($c, string $trozo) use (&$empezado): int {
        $empezado = true;
        echo $trozo;
        return strlen($trozo);
    },
]);
if (!in_array($metodo, ['GET', 'HEAD'], true)) curl_setopt($c, CURLOPT_POSTFIELDS, (string) file_get_contents('php://input'));

if (curl_exec($c) === false && !$empezado) {
    error_log('vercel: ' . curl_error($c));
    header_remove();
    http_response_code(502);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo '{"error":"Ahora mismo no se puede conectar. Prueba en unos minutos."}';
}
