<?php
// Igual que data/estudio-novedades.ts, estudio-reparto.ts y estudio-push.ts: qué tiene cada persona por ver y
// los avisos en el móvil con el estándar Web Push (RFC 8030, 8291 y 8292).
declare(strict_types=1);

const ORDEN_NOVEDADES = ['calendario', 'hecho', 'respuesta', 'estilo', 'video', 'pareja', 'nuevo'];
/** Antes de esta fecha no se guardaba quién había abierto cada pieza: se da por visto. */
const VISTO_DESDE = '2026-12-24T00:30:00.000Z';
/** El servidor llama a esta dirección: solo se admiten los servicios de los navegadores. */
const SERVICIOS_PUSH = '/(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/D';

/* ---------- Novedades ---------- */

/** Se mira dos veces al día: a las 10:00 el día en curso y a las 18:00 el siguiente. */
function recordatorio(array $piezas, int $ahora): ?array
{
    $madrid = (new DateTime("@$ahora"))->setTimezone(new DateTimeZone('Europe/Madrid'));
    [$hora, $minuto, $segundo] = array_map('intval', explode(':', $madrid->format('H:i:s')));
    if ($hora < 10) return null;
    $tarde = $hora >= 18;
    $desde = $ahora - ($hora - ($tarde ? 18 : 10)) * 3600 - $minuto * 60 - $segundo;
    $dia = $tarde ? gmdate('Y-m-d', strtotime($madrid->format('Y-m-d') . 'T12:00:00Z') + 86400) : $madrid->format('Y-m-d');
    $suyas = array_filter($piezas, static function ($p) use ($dia) { return ($p['plan']['fecha'] ?? null) === $dia; });
    $sinVisto = array_filter($suyas, static function ($p) { return $p['decision']['estado'] !== 'aprobada'; });
    $sinDia = count(array_filter($piezas, static function ($p) { return $p['decision']['estado'] === 'aprobada' && !$p['plan'] && !$p['anterior']; }));
    $cuando = $tarde ? 'Mañana' : 'Hoy';
    $falta = '';
    if (!$suyas) $falta = "$cuando no hay nada programado";
    elseif ($sinVisto) $falta = "$cuando sale un álbum sin visto bueno";
    elseif ($tarde && $sinDia) $falta = $sinDia === 1 ? 'Un álbum aprobado no tiene día' : "$sinDia álbumes aprobados no tienen día";
    return $falta === '' ? null : ['fecha' => gmdate('Y-m-d\TH:i:s', $desde) . '.000Z', 'falta' => $falta];
}

function novedades_de(string $autor, array $todo, ?int $ahora = null): array
{
    $lista = [];
    $mirar = static function (string $id, array $posibles) use (&$lista, $autor, $todo) {
        $visto = $todo['vistos']["$autor:$id"] ?? VISTO_DESDE;
        foreach ($posibles as [$tipo, $fecha]) {
            if ($fecha && $fecha > $visto) {
                $lista[] = ['id' => $id, 'tipo' => $tipo, 'fecha' => $fecha];
                return;
            }
        }
    };
    $respuesta = static function (array $hilo) { $u = end($hilo); return $u && $u['de'] === 'claude' ? $u['fecha'] : null; };
    $pareja = static function (array $hilo) use ($autor) {
        return ultimo($hilo, static function ($m) use ($autor) { return $m['de'] === 'equipo' && !empty($m['autor']) && $m['autor'] !== $autor; })['fecha'] ?? null;
    };

    foreach ($todo['piezas'] as $p) {
        $d = $p['decision'];
        $mirar($p['id'], [
            ['hecho', $p['hecho']['fecha'] ?? null],
            ['respuesta', $respuesta($p['hilo'])],
            ['pareja', $d['estado'] === 'aprobada' && !empty($d['autor']) && $d['autor'] !== $autor ? $d['fecha'] : null],
            ['pareja', $pareja($p['hilo'])],
            ['nuevo', $d['estado'] === 'pendiente' ? $p['subida'] : null],
        ]);
    }
    // Con el estilo ya elegido, sus carruseles de prueba dejan de ser algo por ver.
    $elegidos = [];
    foreach ($todo['estilos'] as $e) if ($e['decision']['estado'] === 'aprobada') $elegidos[] = $e['id'];
    foreach ($todo['estilos'] as $e) {
        $d = $e['decision'];
        $porElegir = $d['estado'] === 'pendiente' && !in_array($e['ejemplo']['de'] ?? '', $elegidos, true);
        $mirar($e['id'], [
            ['respuesta', $respuesta($e['hilo'])],
            [($e['tipo'] ?? '') === 'ejemplo' ? 'nuevo' : 'estilo', $porElegir ? $e['subida'] : null],
            ['pareja', ($d['autor'] ?? null) !== $autor ? $d['fecha'] : null],
            ['pareja', $pareja($e['hilo'])],
        ]);
    }
    $mirar(WEB, [['respuesta', $respuesta($todo['web'])], ['pareja', $pareja($todo['web'])]]);
    // Cada idea lleva su conversación: cuenta cualquier respuesta, no solo la última.
    $contestado = static function (array $hilo) {
        return ultimo($hilo, static function ($m) { return $m['de'] === 'claude' && ($m['texto'] !== '' || !empty($m['estado'])); })['fecha'] ?? null;
    };
    $deVideos = array_values(array_filter($todo['ideas'], static function ($m) { return es_video($m['sobre'] ?? null); }));
    $sueltas = array_values(array_filter($todo['ideas'], static function ($m) { return !es_video($m['sobre'] ?? null); }));
    $mirar(IDEAS, [['respuesta', $contestado($sueltas)], ['pareja', $pareja($sueltas)]]);
    // Las valora Andrea; Alex se entera cuando ella dice algo.
    $mirar(VIDEOS, [['respuesta', $contestado($deVideos)], ['video', $autor === 'Andrea' ? $todo['videos']['subida'] ?? null : null], ['pareja', $pareja($deVideos)]]);
    $pendiente = recordatorio($todo['piezas'], $ahora ?? time());
    if ($pendiente && $pendiente['fecha'] > ($todo['vistos']["$autor:" . CALENDARIO] ?? '')) {
        $lista[] = ['id' => CALENDARIO, 'tipo' => 'calendario'] + $pendiente;
    }
    return ordenar($lista, static function ($a, $b) {
        return array_search($a['tipo'], ORDEN_NOVEDADES, true) <=> array_search($b['tipo'], ORDEN_NOVEDADES, true) ?: strcmp($b['fecha'], $a['fecha']);
    });
}

/** Un solo aviso para todo, sin nombrar los destinos: se lee con el móvil bloqueado. */
function resumen(array $novedades, string $autor): array
{
    $frases = [
        'hecho' => ['álbum con tus cambios hechos', 'álbumes con tus cambios hechos'],
        'respuesta' => ['respuesta a tus notas', 'respuestas a tus notas'],
        'estilo' => ['portada por elegir', 'portadas por elegir'],
        'video' => ['Ideas de vídeos por valorar', ''],
        'pareja' => ['cosa nueva', 'cosas nuevas'],
        'nuevo' => ['álbum nuevo por ver', 'álbumes nuevos por ver'],
    ];
    $otra = $autor === AUTORES[0] ? AUTORES[1] : AUTORES[0];
    $partes = [];
    foreach (ORDEN_NOVEDADES as $tipo) {
        $suyas = array_values(array_filter($novedades, static function ($n) use ($tipo) { return $n['tipo'] === $tipo; }));
        $n = count($suyas);
        if (!$n) continue;
        if ($tipo === 'video') $partes[] = $frases['video'][0];
        else $partes[] = $tipo === 'calendario' ? $suyas[0]['falta'] : "$n " . $frases[$tipo][$n === 1 ? 0 : 1] . ($tipo === 'pareja' ? " de $otra" : '');
    }
    return ['titulo' => $partes[0], 'texto' => count($partes) > 1 ? 'Y también: ' . implode(', ', array_slice($partes, 1)) . '.' : 'Toca para verlo.'];
}

/* ---------- Web Push ---------- */

function b64url(string $datos): string { return rtrim(strtr(base64_encode($datos), '+/', '-_'), '='); }
function de_b64url(string $texto): string { return (string) base64_decode(strtr($texto, '-_', '+/')); }

function leer_suscripcion($valor): ?array
{
    $endpoint = $valor['endpoint'] ?? null;
    $p256dh = $valor['keys']['p256dh'] ?? null;
    $auth = $valor['keys']['auth'] ?? null;
    if (!is_string($endpoint) || strlen($endpoint) > 1000 || !is_string($p256dh) || !is_string($auth)) return null;
    // Sin usuario, puerto ni caracteres raros: la dirección que se comprueba es la misma a la que se llama.
    if (!preg_match('#^https://([a-z0-9.-]+)/[\x21-\x7e]*$#D', $endpoint, $partes) || !preg_match(SERVICIOS_PUSH, $partes[1])) return null;
    if (strlen(de_b64url($p256dh)) !== 65 || strlen(de_b64url($auth)) !== 16) return null;
    return ['endpoint' => $endpoint, 'p256dh' => $p256dh, 'auth' => $auth];
}

function pem(string $tipo, string $der): string
{
    return "-----BEGIN $tipo-----\n" . chunk_split(base64_encode($der), 64, "\n") . "-----END $tipo-----\n";
}

/** Llave pública P-256 a partir de sus 65 bytes. */
function llave_publica(string $punto)
{
    return openssl_pkey_get_public(pem('PUBLIC KEY', hex2bin('3059301306072a8648ce3d020106082a8648ce3d030107034200') . $punto));
}

function llave_privada(string $privada, string $punto)
{
    $privada = str_pad($privada, 32, "\0", STR_PAD_LEFT);
    return openssl_pkey_get_private(pem('EC PRIVATE KEY', hex2bin('30770201010420') . $privada . hex2bin('a00a06082a8648ce3d030107a144034200') . $punto));
}

function nuevo_par(): array
{
    $llave = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
    if (!$llave) throw new RuntimeException('No se ha podido crear la llave');
    $ec = openssl_pkey_get_details($llave)['ec'];
    $relleno = static function (string $n) { return str_pad($n, 32, "\0", STR_PAD_LEFT); };
    return ['llave' => $llave, 'punto' => "\x04" . $relleno($ec['x']) . $relleno($ec['y']), 'privada' => $relleno($ec['d'])];
}

/** Solo el móvil suscrito puede leer el contenido. */
function cifrar_aviso(string $texto, array $suscripcion): string
{
    $suya = de_b64url($suscripcion['p256dh']);
    $par = nuevo_par();
    $publica = llave_publica($suya);
    $comun = $publica ? openssl_pkey_derive($publica, $par['llave'], 32) : false;
    if ($comun === false) throw new RuntimeException('Llave del móvil no válida');
    $secreto = hash_hkdf('sha256', $comun, 32, "WebPush: info\0" . $suya . $par['punto'], de_b64url($suscripcion['auth']));
    $sal = random_bytes(16);
    $clave = hash_hkdf('sha256', $secreto, 16, "Content-Encoding: aes128gcm\0", $sal);
    $nonce = hash_hkdf('sha256', $secreto, 12, "Content-Encoding: nonce\0", $sal);
    $sello = '';
    $cifrado = openssl_encrypt($texto . "\x02", 'aes-128-gcm', $clave, OPENSSL_RAW_DATA, $nonce, $sello);
    return $sal . pack('N', 4096) . chr(65) . $par['punto'] . $cifrado . $sello;
}

function credencial_push(string $endpoint, array $llaves): string
{
    $punto = de_b64url($llaves['publica']);
    $cuerpo = b64url(a_json(['typ' => 'JWT', 'alg' => 'ES256'])) . '.' . b64url(a_json([
        'aud' => 'https://' . parse_url($endpoint, PHP_URL_HOST), 'exp' => time() + 12 * 3600, 'sub' => 'https://viajan2juntos.es',
    ]));
    if (!openssl_sign($cuerpo, $der, llave_privada(de_b64url($llaves['privada']), $punto), OPENSSL_ALGO_SHA256)) throw new RuntimeException('No se ha podido firmar');
    // OpenSSL firma en DER; el estándar pide los dos números seguidos, de 32 bytes cada uno.
    $largo = ord($der[3]);
    $firma = '';
    foreach ([substr($der, 4, $largo), substr($der, 6 + $largo)] as $n) $firma .= str_pad(ltrim($n, "\0"), 32, "\0", STR_PAD_LEFT);
    return "vapid t=$cuerpo." . b64url($firma) . ", k={$llaves['publica']}";
}

/** El par de llaves firma los avisos. Nace la primera vez y no sale de la base de datos. */
function llaves_de_avisos(): array
{
    $guardadas = valor(orden('GET', clave('llaves-avisos')));
    if ($guardadas) return $guardadas;
    $par = nuevo_par();
    $nuevas = a_json(['publica' => b64url($par['punto']), 'privada' => b64url($par['privada'])]);
    return valor(redis(['SET', clave('llaves-avisos'), $nuevas, 'NX'], ['GET', clave('llaves-avisos')])[1]); // si dos llegan a la vez, vale la primera
}

/** «enviado», «fallo» o, si ese móvil ya no quiere avisos, «caducada». */
function enviar_aviso(array $suscripcion, array $aviso, array $llaves): string
{
    try {
        $c = curl_init($suscripcion['endpoint']);
        curl_setopt_array($c, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => cifrar_aviso(a_json($aviso), $suscripcion),
            CURLOPT_HTTPHEADER => [
                'Authorization: ' . credencial_push($suscripcion['endpoint'], $llaves),
                'Content-Encoding: aes128gcm', 'Content-Type: application/octet-stream', 'TTL: 43200', 'Urgency: normal', 'Expect:',
            ],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
            CURLOPT_TIMEOUT => 8,
        ]);
        curl_exec($c);
        $estado = curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    } catch (Throwable $e) {
        error_log('estudio aviso: ' . $e->getMessage());
        return 'fallo';
    }
    if ($estado >= 200 && $estado < 300) return 'enviado';
    error_log("estudio aviso: $estado");
    return in_array($estado, [404, 410], true) ? 'caducada' : 'fallo';
}

/* ---------- Reparto ---------- */

function clave_movil(string $endpoint): string { return hash('sha256', $endpoint); }

function olvidar_movil(string $endpoint): void
{
    $movil = clave_movil($endpoint);
    redis(['HDEL', clave('moviles'), $movil], ['HDEL', clave('avisos-enviados'), $movil], ['HDEL', clave('avisos-mostrados'), $movil]);
}

/** Solo la hora del último: sirve para saber si los avisos llegan. */
function apuntar_aviso(string $lista, string $endpoint): void
{
    redis(['HSET', clave($lista), clave_movil($endpoint), ahora_iso()], ['EXPIRE', clave($lista), (string) GUARDA_AVISOS]);
}

/** Cómo van los avisos de cada móvil, sin su dirección. */
function estado_de_avisos(): array
{
    [$moviles, $enviados, $mostrados] = array_map('mapa', redis(['HGETALL', clave('moviles')], ['HGETALL', clave('avisos-enviados')], ['HGETALL', clave('avisos-mostrados')]));
    $lista = [];
    foreach ($moviles as $clave => $movil) {
        $lista[] = ['autor' => $movil['autor'], 'servicio' => parse_url($movil['suscripcion']['endpoint'], PHP_URL_HOST), 'enviado' => $enviados[$clave] ?? null, 'mostrado' => $mostrados[$clave] ?? null];
    }
    return $lista;
}

/** Manda como mucho un aviso por persona, y solo si hay algo nuevo desde el anterior. */
function repartir_avisos(): array
{
    $moviles = array_values(mapa(orden('HGETALL', clave('moviles'))));
    $de = static function (string $autor) use ($moviles) {
        return array_filter($moviles, static function ($m) use ($autor) { return $m['autor'] === $autor; });
    };
    $activados = [];
    foreach (AUTORES as $autor) $activados[$autor] = count($de($autor));
    $nada = ['avisados' => (object) [], 'activados' => $activados];
    // De noche no se molesta: lo que haya sale en la primera llamada de la mañana.
    if ((int) (new DateTime('now', new DateTimeZone('Europe/Madrid')))->format('G') < 8) return $nada + ['motivo' => 'De noche no se avisa'];
    if (!$moviles) return $nada + ['motivo' => 'Nadie ha activado los avisos'];
    $mirado = ahora_iso(); // lo que llegue mientras se envía cuenta para el siguiente
    $todo = leer_piezas();
    $avisados = mapa(orden('HGETALL', clave('avisados')));
    $llaves = llaves_de_avisos();
    $enviados = [];
    foreach (AUTORES as $autor) {
        $pendientes = novedades_de($autor, $todo);
        $nuevas = array_filter($pendientes, static function ($n) use ($avisados, $autor) { return $n['fecha'] > ($avisados[$autor] ?? ''); });
        if (!$activados[$autor] || !$nuevas) continue;
        $aviso = resumen($pendientes, $autor) + ['total' => count($pendientes)];
        $enviados[$autor] = 0;
        foreach ($de($autor) as $movil) {
            $resultado = enviar_aviso($movil['suscripcion'], $aviso, $llaves);
            if ($resultado === 'enviado') {
                $enviados[$autor]++;
                apuntar_aviso('avisos-enviados', $movil['suscripcion']['endpoint']);
            }
            if ($resultado === 'caducada') olvidar_movil($movil['suscripcion']['endpoint']);
        }
        if ($enviados[$autor]) orden('HSET', clave('avisados'), $autor, $mirado);
    }
    return ['avisados' => (object) $enviados, 'activados' => $activados];
}

/** Deja apuntado que hay algo por avisar. Lo manda api/_avisar.php, para no hacer esperar a quien sube. */
function avisar_pronto(): void
{
    $marca = carpeta_privada() . '/avisar-pronto';
    if (!is_file($marca)) @touch($marca);
}
