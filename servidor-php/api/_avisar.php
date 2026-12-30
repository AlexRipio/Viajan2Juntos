<?php
// Tarea programada, cada minuto: php /home/viajan2juntos/www/api/_avisar.php
// Avisa un minuto después del primer cambio: varios seguidos dan un solo aviso. Cada hora repasa además los
// recordatorios del calendario. No se puede abrir desde la web.
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && isset($_SERVER['REQUEST_METHOD'])) exit;
require __DIR__ . '/_comun.php';
require __DIR__ . '/_estudio_almacen.php';
require __DIR__ . '/_estudio_avisos.php';

touch(carpeta_privada() . '/en-marcha'); // desde aquí, _traer.php ya no copia encima
$marca = carpeta_privada() . '/avisar-pronto';
$hay = is_file($marca) && time() - filemtime($marca) >= 60;
if (!$hay && date('i') !== '01') exit;
if ($hay) unlink($marca); // lo que llegue desde ahora cuenta para la siguiente
try {
    repartir_avisos();
} catch (Throwable $e) {
    error_log('estudio avisos: ' . $e->getMessage()); // queda el repaso de cada hora
}
