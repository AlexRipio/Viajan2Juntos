<?php
// La app de revisión en un servidor sin Node.js. Responde a lo mismo que app/estudio, salvo las notas de voz:
// aquí se dictan con el teclado del móvil.
declare(strict_types=1);
require __DIR__ . '/_comun.php';
require __DIR__ . '/_estudio_almacen.php';
require __DIR__ . '/_estudio_avisos.php';
require __DIR__ . '/_estudio_archivos.php';

const COOKIE_ESTUDIO = 'v2j_estudio';
const SESION_SEGUNDOS = 60 * 60 * 24 * 90;
// Las mismas huellas que data/estudio-auth.ts. Las llaves no están en el repositorio.
const HUELLA_ENLACE = 'dd38503a3adcc36a3504e951b87316e92c3c340cd30f4daee9140dad73fc7cd1';
const HUELLA_AUTOMATIZACION = '3ea5d0fc3ffdba77db11d3c9863f5a22e70a4f28ba169db187a7e95f3741088f';

/* ---------- Acceso ---------- */

function firma_sesion(int $caduca): string { return hash_hmac('sha256', "estudio:$caduca", secreto()); }

function hay_sesion(): bool
{
    [$caduca, $firma] = explode('.', (string) ($_COOKIE[COOKIE_ESTUDIO] ?? ''), 2) + ['', ''];
    return ctype_digit($caduca) && strlen($caduca) < 12 && (int) $caduca > time() && hash_equals(firma_sesion((int) $caduca), $firma);
}

function poner_cookie(string $valor, int $caduca, string $nombre = COOKIE_ESTUDIO, string $sitio = 'Lax'): void
{
    $local = preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/', $_SERVER['HTTP_HOST'] ?? '') === 1;
    setcookie($nombre, $valor, ['expires' => $caduca, 'path' => '/estudio', 'secure' => !$local, 'httponly' => true, 'samesite' => $sitio]);
}

function es_automatizacion(): bool
{
    $cabecera = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    return hash_equals(HUELLA_AUTOMATIZACION, hash('sha256', (string) preg_replace('/^Bearer /', '', $cabecera)));
}

/** Las peticiones que cambian algo tienen que salir de la propia web. */
function mismo_origen(): bool
{
    $p = parse_url($_SERVER['HTTP_ORIGIN'] ?? '');
    if (!$p || empty($p['host'])) return false;
    return strtolower($p['host'] . (isset($p['port']) ? ":{$p['port']}" : '')) === strtolower($_SERVER['HTTP_HOST'] ?? '');
}

/* ---------- Peticiones y respuestas ---------- */

function contestar($datos, int $estado = 200): void { responder($datos, $estado, 'private, no-store'); }
function fallo(string $error, int $estado): void { contestar(['error' => $error], $estado); }
function no_encontrado(): void { fallo('No encontrado', 404); }

function documento(string $cual): void
{
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: private, no-store');
    echo datos_estudio()[$cual];
    exit;
}

/** Las pantallas salen de data/estudio-html.ts. Las escribe scripts/web-estatica.mjs. */
function datos_estudio(): array { return json_decode(file_get_contents(__DIR__ . '/_estudio.json'), true); }

function cuerpo(): ?array
{
    $crudo = (string) file_get_contents('php://input');
    return is_object(json_decode($crudo)) ? json_decode($crudo, true) : null;
}

function texto($valor, int $max): string
{
    if (!is_string($valor)) return '';
    return mb_substr((string) preg_replace('/^[\s\p{Z}\x{FEFF}]+|[\s\p{Z}\x{FEFF}]+$/u', '', $valor), 0, $max);
}

function entero($valor, int $max = 1000000): int
{
    return is_numeric($valor) && (float) $valor === floor((float) $valor) && (float) $valor >= 0 && (float) $valor <= $max ? (int) $valor : 0;
}

/** Número de lámina válido para la pieza, o 0 si se habla de ella en general. */
function numero_lamina($valor, int $total): int
{
    $n = entero($valor);
    return $n > 0 && $n <= $total ? $n : 0;
}

function lista($valor, int $max): array
{
    return is_array($valor) ? array_values(array_filter(array_slice(array_values($valor), 0, $max), 'is_array')) : [];
}

/** Quita lo que no se sabe, como hace JSON.stringify con undefined. */
function sin_nulos(array $datos): array { return array_filter($datos, static function ($v) { return $v !== null; }); }

/* ---------- Lo que ven Alex y Andrea ---------- */

function decidir(string $id, ?array $c): void
{
    $estado = $c['estado'] ?? null;
    if (!in_array($estado, ['pendiente', 'cambios', 'aprobada'], true)) fallo('Petición no válida', 400);
    $nota = $estado === 'cambios' ? texto($c['nota'] ?? null, 2000) : '';
    if ($estado === 'cambios' && $nota === '') fallo('Falta el comentario', 400);
    $autor = leer_autor($c['autor'] ?? null);
    $pieza = leer_ficha($id);
    if (!$pieza) no_encontrado();
    // Si la pieza ha cambiado mientras se revisaba, hay que volver a mirarla.
    if (($c['version'] ?? null) !== $pieza['version']) fallo('Hay una versión nueva', 409);
    $esEstilo = ($pieza['tipo'] ?? '') === 'estilo';
    $opcion = $esEstilo ? numero_lamina($c['opcion'] ?? null, count($pieza['laminas'])) : 0;
    if ($esEstilo && $estado === 'aprobada' && !$opcion) fallo('Falta la opción', 400);

    if ($estado === 'pendiente') {
        $anterior = decision_vigente($pieza, valor(orden('HGET', clave('decisiones'), $id)));
        retirar_ultimo_mensaje($id, $anterior['mensaje']);
    }
    $mensaje = $nota === '' ? null : anadir_mensaje($id, sin_nulos([
        'de' => 'equipo', 'texto' => $nota, 'lamina' => numero_lamina($c['lamina'] ?? null, count($pieza['laminas'])), 'autor' => $autor,
    ]));
    $decision = sin_nulos([
        'estado' => $estado, 'version' => $pieza['version'], 'fecha' => ahora_iso(), 'mensaje' => $mensaje['id'] ?? '', 'autor' => $autor, 'opcion' => $opcion ?: null,
    ]);
    orden('HSET', clave('decisiones'), $id, a_json($decision));
    apuntar($autor, ['cambios' => 'nota', 'pendiente' => 'reabre', 'aprobada' => $opcion ? 'elige' : 'aprueba'][$estado], ['id' => $id]);
    contestar(['decision' => $decision, 'hilo' => leer_hilo($id)]);
}

function comentar(string $id, ?array $c): void
{
    $nota = texto($c['nota'] ?? null, 2000);
    // Las ideas de vídeos también se votan. Pedir un cambio lleva siempre su comentario.
    $sobre = $id === IDEAS ? texto($c['sobre'] ?? null, 60) : '';
    $voto = es_video($sobre) && in_array($c['voto'] ?? null, VOTOS, true) ? $c['voto'] : null;
    if ($nota === '' && (!$voto || $voto === 'cambios')) fallo('Falta el comentario', 400);
    $autor = leer_autor($c['autor'] ?? null);
    $laminas = 0;
    if ($sobre !== '' && !existe_idea($sobre)) no_encontrado();
    if ($id !== WEB && $id !== IDEAS) {
        $pieza = leer_ficha($id);
        if (!$pieza) no_encontrado();
        $laminas = count($pieza['laminas']);
    }
    anadir_mensaje($id, sin_nulos([
        'de' => 'equipo', 'texto' => $nota, 'lamina' => numero_lamina($c['lamina'] ?? null, $laminas), 'autor' => $autor, 'sobre' => $sobre ?: null, 'voto' => $voto,
    ]));
    if ($voto) apuntar($autor, 'voto', ['id' => $sobre, 'dato' => $voto]);
    elseif ($id === IDEAS) apuntar($autor, 'idea', ['id' => es_video($sobre) ? $sobre : $id]);
    else apuntar($autor, $id === WEB ? 'web' : 'nota', ['id' => $id]);
    contestar(['hilo' => leer_hilo($id)]);
}

function planificar(string $id, ?array $c): void
{
    if ($c === null) fallo('Petición no válida', 400);
    if (!leer_pieza($id)) no_encontrado();
    $fecha = $c['fecha'] ?? null;
    $autor = leer_autor($c['autor'] ?? null);
    if (!$fecha) {
        quitar_plan($id);
        apuntar($autor, 'sin-fecha', ['id' => $id]);
        contestar(['plan' => null]);
    }
    if (!fecha_valida($fecha) || !hora_valida($c['hora'] ?? null)) fallo('Fecha no válida', 400);
    $antes = valor(orden('HGET', clave('plan'), $id));
    $plan = guardar_plan($id, sin_nulos([
        'fecha' => $fecha, 'hora' => $c['hora'], 'programada' => ($c['programada'] ?? null) === true, 'autor' => $autor,
    ]));
    if (!$plan) fallo('Ese día está completo', 409);
    if (($antes['fecha'] ?? null) !== $fecha || $antes['hora'] !== $c['hora']) apuntar($autor, 'fecha', ['id' => $id, 'dato' => "$fecha {$c['hora']}"]);
    elseif ($antes['programada'] !== $plan['programada']) apuntar($autor, $plan['programada'] ? 'tiktok' : 'sin-tiktok', ['id' => $id]);
    contestar(['plan' => $plan]);
}

/** Apunta este móvil y le manda un primer aviso, para comprobar que llega. */
function activar_avisos(?array $c): void
{
    $autor = leer_autor($c['autor'] ?? null);
    $suscripcion = leer_suscripcion(is_array($c['suscripcion'] ?? null) ? $c['suscripcion'] : null);
    if (!$autor || !$suscripcion) fallo('Suscripción no válida', 400);
    $aviso = ['titulo' => 'Avisos activados', 'texto' => "$autor, aquí te diremos cuándo hay algo por ver."];
    if (enviar_aviso($suscripcion, $aviso, llaves_de_avisos()) !== 'enviado') fallo('No se ha podido avisar a este móvil', 502);
    redis(
        ['HSET', clave('moviles'), clave_movil($suscripcion['endpoint']), a_json(['autor' => $autor, 'suscripcion' => $suscripcion])],
        ['HSET', clave('avisados'), $autor, ahora_iso()]
    );
    apuntar_aviso('avisos-enviados', $suscripcion['endpoint']);
    contestar(['activado' => $autor]);
}

function lamina(string $id, string $version, string $n): void
{
    $lamina = valor(orden('HGET', clave('laminas', $id, $version), $n));
    if (!$lamina) no_encontrado();
    header('Content-Type: ' . $lamina['tipo']);
    header('Cache-Control: private, max-age=2592000, immutable');
    echo base64_decode($lamina['base64']);
    exit;
}

/* El registro: «¿Quién eres?» se elige sin comprobar nada, así que solo lo ven los aparatos ligados a él. El primero que
   lo activa queda ligado; los demás entran si desde uno de los suyos se les abre un hueco durante unos minutos. */
const COOKIE_APARATO = 'v2j_actividad';
const HUECO_SEGUNDOS = 600;

function aparato_conocido(): bool
{
    $aparato = $_COOKIE[COOKIE_APARATO] ?? '';
    return is_string($aparato) && $aparato !== '' && orden('HEXISTS', clave('actividad-aparatos'), hash('sha256', $aparato)) === 1;
}

function actividad(string $metodo, ?array $c): void
{
    if ($metodo === 'GET') {
        if (aparato_conocido()) contestar(['sucesos' => leer_actividad()]);
        contestar(['acceso' => orden('EXISTS', clave('actividad-primero')) ? 'cerrado' : 'libre']);
    }
    if ($metodo === 'POST') {
        $que = $c['que'] ?? null;
        if (!in_array($que, ['entra', 'sale'], true)) fallo('Petición no válida', 400);
        apuntar(leer_autor($c['autor'] ?? null), $que);
        contestar(['apuntado' => true]);
    }
    if (($c['otro'] ?? null) === true) {
        if (!aparato_conocido()) fallo('No autorizado', 401);
        orden('SET', clave('actividad-hueco'), '1', 'EX', (string) HUECO_SEGUNDOS);
        contestar(['abierto' => true]);
    }
    $primero = orden('SET', clave('actividad-primero'), '1', 'NX') === 'OK';
    if (!$primero && orden('DEL', clave('actividad-hueco')) !== 1) fallo('Ya está activado en otro aparato', 409);
    $aparato = b64url(random_bytes(32));
    orden('HSET', clave('actividad-aparatos'), hash('sha256', $aparato), ahora_iso());
    poner_cookie($aparato, time() + 400 * 86400, COOKIE_APARATO, 'Strict');
    contestar(['activado' => true]);
}

/** Pide sitio para un archivo. El límite se decide aquí, antes de que salga nada del móvil. */
function pedir_envio(?array $c): void
{
    $autor = leer_autor($c['autor'] ?? null);
    $nombre = mb_substr((string) preg_replace('#[\p{C}/\\\\]#u', '', texto($c['nombre'] ?? null, 300)), -120);
    $bytes = entero($c['bytes'] ?? null, PHP_INT_MAX);
    if (!$autor || $bytes < 1) fallo('Petición no válida', 400);
    $clase = TIPOS_ENVIO[strtolower(pathinfo($nombre, PATHINFO_EXTENSION))][0] ?? null;
    if (!$clase) contestar(['error' => 'Tipo no admitido', 'motivo' => 'tipo'], 415);
    if ($bytes > CLASES_ENVIO[$clase]['archivo']) contestar(['error' => 'Pesa demasiado', 'motivo' => 'tamano'], 413);
    pedir_permiso($autor, $nombre, $bytes, texto($c['nota'] ?? null, 300));
}

function app_privada(string $metodo, array $r): void
{
    $id = $r[1] ?? '';
    $lee = $metodo === 'GET';
    if ($r[0] === 'lamina') {
        // Sin sesión responde igual que si la imagen no existiera.
        if (!$lee || count($r) !== 4 || !hay_sesion() || !id_valido($id) || !version_valida($r[2]) || !ctype_digit($r[3])) no_encontrado();
        lamina($id, $r[2], (string) (int) $r[3]);
    }
    if ($r[0] === 'clip') {
        if (!$lee || count($r) !== 3 || !hay_sesion() || !id_valido($id) || !version_valida($r[2])) no_encontrado();
        $clip = clip_subido($id, $r[2]);
        if (!$clip) no_encontrado();
        contestar(['url' => direccion('bajar', $clip['ruta'], $clip['bytes'])]);
    }
    if ($metodo === 'PUT' && $r === ['avisos']) {
        // El móvil dice que ha enseñado un aviso. Llega con la app cerrada y quizá sin sesión: vale la dirección de su
        // suscripción, que solo conocen él y el servidor.
        if (!mismo_origen()) fallo('No autorizado', 401);
        $endpoint = texto(cuerpo()['endpoint'] ?? null, 1000);
        if ($endpoint !== '' && orden('HEXISTS', clave('moviles'), clave_movil($endpoint))) apuntar_aviso('avisos-mostrados', $endpoint);
        contestar(['apuntado' => true]);
    }
    if (!hay_sesion() || (!$lee && !mismo_origen())) fallo('No autorizado', 401);
    $c = $lee ? null : cuerpo();
    if ($r === ['actividad'] && in_array($metodo, ['GET', 'POST', 'PUT'], true)) actividad($metodo, $c);
    $ruta = "$metodo " . implode('/', count($r) > 1 && $r[0] !== 'avisos' ? array_replace($r, [1 => '*']) : $r);
    if (strpos($ruta, '*') !== false && !id_valido($id)) no_encontrado();
    switch ($ruta) {
        case 'GET piezas':
            $todo = leer_piezas();
            $novedades = [];
            foreach (AUTORES as $autor) $novedades[$autor] = novedades_de($autor, $todo);
            contestar([
                'piezas' => $todo['piezas'], 'estilos' => $todo['estilos'], 'web' => $todo['web'], 'ideas' => $todo['ideas'], 'videos' => $todo['videos'],
                'novedades' => $novedades, 'dias' => (object) $todo['dias'], 'envios' => true, 'app' => datos_estudio()['version'],
            ]);
            // no break
        case 'POST piezas/*/decision': decidir($id, $c);
            // no break
        case 'POST piezas/*/mensajes': comentar($id, $c);
            // no break
        case 'POST piezas/*/visto':
            $autor = leer_autor($c['autor'] ?? null);
            if (!$autor) fallo('Falta quién lo ha visto', 400);
            orden('HSET', clave('vistos'), "$autor:$id", ahora_iso());
            contestar(['visto' => $id]);
            // no break
        case 'POST plan/*': planificar($id, $c);
            // no break
        case 'POST dias':
            $fecha = $c['fecha'] ?? null;
            if (!fecha_valida($fecha)) fallo('Fecha no válida', 400);
            $autor = leer_autor($c['autor'] ?? null);
            $listo = ($c['listo'] ?? null) === true;
            if ($listo) orden('HSET', clave('dias'), $fecha, $autor ?? '');
            else orden('HDEL', clave('dias'), $fecha);
            apuntar($autor, $listo ? 'dia' : 'sin-dia', ['dato' => $fecha]);
            contestar(['fecha' => $fecha]);
            // no break
        case 'GET avisos': contestar(['llave' => llaves_de_avisos()['publica']]);
            // no break
        case 'POST avisos': activar_avisos($c);
            // no break
        case 'DELETE avisos':
            $endpoint = texto($c['endpoint'] ?? null, 1000);
            if ($endpoint !== '') olvidar_movil($endpoint);
            contestar(['quitado' => true]);
            // no break
        case 'GET envios': contestar(ver_envios());
            // no break
        case 'POST envios': pedir_envio($c);
            // no break
        case 'POST envios/*': contestar(...(confirmar_envio($id) ? [['recibido' => true]] : [['error' => 'No ha llegado entero'], 409]));
    }
    no_encontrado();
}

/* ---------- Lo que usa scripts/estudio.mjs ---------- */

function subir_pieza(string $id, ?array $c): void
{
    $version = texto($c['version'] ?? null, 64);
    $titulo = texto($c['titulo'] ?? null, 40);
    $laminas = array_map(static function ($x) {
        return ['alt' => texto($x['alt'] ?? null, 300)] + (empty($x['nombre']) ? [] : ['nombre' => texto($x['nombre'], 40)]);
    }, lista($c['laminas'] ?? null, MAX_LAMINAS));
    if (reservado($id) || !version_valida($version) || $titulo === '' || !$laminas || es_clip($id) !== !empty($c['video'])) fallo('Pieza no válida', 400);

    $tipo = in_array($c['tipo'] ?? null, ['estilo', 'ejemplo'], true) ? $c['tipo'] : null;
    $ejemplo = null;
    if ($tipo === 'ejemplo') {
        $ejemplo = ['de' => texto($c['ejemplo']['de'] ?? null, 60), 'opcion' => numero_lamina($c['ejemplo']['opcion'] ?? null, MAX_LAMINAS)];
        if (!id_valido($ejemplo['de']) || !$ejemplo['opcion']) fallo('Falta de qué estilo y opción es el ejemplo', 400);
    }
    $pieza = sin_nulos([
        'id' => $id, 'version' => $version, 'titulo' => $titulo,
        'subtitulo' => texto($c['subtitulo'] ?? null, 80),
        'texto' => texto($c['texto'] ?? null, 4000),
        'etiquetas' => texto($c['etiquetas'] ?? null, 500),
        'datos' => array_map(static function ($x) {
            return ['valor' => texto($x['valor'] ?? null, 12), 'nota' => texto($x['nota'] ?? null, 30)];
        }, lista($c['datos'] ?? null, 3)),
        'laminas' => $laminas, 'subida' => ahora_iso(),
        'video' => es_clip($id) ? ['segundos' => (int) round((float) ($c['video']['segundos'] ?? 0))] : null,
        'tipo' => $tipo, 'ejemplo' => $ejemplo,
    ]);
    if (es_clip($id) && !clip_subido($id, $version)) fallo('Falta el vídeo por subir', 409);
    if (!guardar_pieza($pieza)) fallo('Faltan láminas por subir', 409);
    if (es_clip($id)) limpiar_clips($id, $version);
    avisar_pronto();
    contestar(['pieza' => $pieza]);
}

/** Cambia lo que acompaña a la pieza sin tocar su versión: la decisión se conserva. */
function cambiar_pieza(string $id, ?array $c): void
{
    $c = $c ?? [];
    $quitaAnterior = array_key_exists('anterior', $c) && $c['anterior'] === null;
    $ponAnterior = fecha_valida($c['anterior'] ?? null);
    $quitaPlan = array_key_exists('plan', $c) && $c['plan'] === null;
    $plan = $c['plan'] ?? null;
    $nuevo = fecha_valida($plan['fecha'] ?? null) && hora_valida($plan['hora'] ?? null)
        ? ['fecha' => $plan['fecha'], 'hora' => $plan['hora'], 'programada' => false] : null;
    if (!$quitaAnterior && !$ponAnterior && !$quitaPlan && !$nuevo) fallo('Nada que cambiar', 400);
    if (!leer_pieza($id)) no_encontrado();
    if ($quitaAnterior) orden('HDEL', clave('anteriores'), $id);
    if ($ponAnterior) orden('HSET', clave('anteriores'), $id, $c['anterior']);
    if ($quitaPlan) quitar_plan($id);
    if ($nuevo && !guardar_plan($id, $nuevo)) fallo('Ese día está completo', 409);
    contestar(['id' => $id]);
}

function contestar_equipo(string $id, ?array $c): void
{
    $respuesta = texto($c['texto'] ?? null, 2000);
    $hecho = ($c['hecho'] ?? null) === true;
    $estado = in_array($c['estado'] ?? null, ESTADOS_IDEA, true) ? $c['estado'] : null;
    $sobre = $id === IDEAS ? texto($c['sobre'] ?? null, 60) : '';
    // Un voto se da por leído sin contestar ni avisar a nadie.
    $leido = es_video($sobre) && ($c['leido'] ?? null) === true;
    if ($respuesta === '' && !$hecho && !$leido && !($id === IDEAS && $estado)) fallo('Falta el texto', 400);
    $datos = ['de' => 'claude', 'texto' => $respuesta, 'lamina' => 0];
    if ($id === IDEAS) {
        if (!existe_idea($sobre)) no_encontrado();
        $mensaje = anadir_mensaje(IDEAS, $datos + sin_nulos(['sobre' => $sobre, 'estado' => $estado]));
        if ($respuesta === '' && !$estado) contestar(['mensaje' => $mensaje]);
    } else {
        if ($id !== WEB && !leer_ficha($id)) no_encontrado();
        $mensaje = $respuesta === '' ? null : anadir_mensaje($id, $datos);
        // Los cambios ya están puestos: se avisa a quien los pidió.
        if ($hecho && leer_pieza($id)) orden('HSET', clave('hechos'), $id, ahora_iso());
    }
    avisar_pronto();
    contestar(['mensaje' => $mensaje]);
}

function subir_lamina(string $id, string $n): void
{
    $version = (string) ($_GET['version'] ?? '');
    $tipo = (string) ($_SERVER['CONTENT_TYPE'] ?? '');
    $numero = ctype_digit($n) ? numero_lamina($n, MAX_LAMINAS) : 0;
    if (!version_valida($version) || !in_array($tipo, TIPOS_IMAGEN, true) || !$numero) fallo('Lámina no válida', 400);
    $contenido = (string) file_get_contents('php://input');
    if ($contenido === '' || strlen($contenido) > 3 * 1024 * 1024) fallo('La imagen supera 3 MB', 413);
    guardar_lamina($id, $version, $numero, $tipo, $contenido);
    contestar(['guardada' => $numero]);
}

/** La lista de ideas de vídeos para valorar. Sustituye a la anterior y conserva lo que se haya dicho de cada una. */
function subir_videos(?array $c): void
{
    $t = static function ($de, string $campo, int $max): string { return texto(is_array($de) ? $de[$campo] ?? null : null, $max); };
    $ideas = array_map(static function ($i) use ($t) {
        $bloques = array_map(static function ($b) use ($t) {
            $lineas = array_map(static function ($l) use ($t) { return ['quien' => $t($l, 'quien', 40), 'texto' => $t($l, 'texto', 600)]; }, lista($b['lineas'] ?? null, 30));
            return ['titulo' => $t($b, 'titulo', 80), 'se_ve' => $t($b, 'se_ve', 300), 'lineas' => array_values(array_filter($lineas, static function ($l) { return $l['texto'] !== ''; }))];
        }, lista($i['detalle']['bloques'] ?? null, 20));
        $bloques = array_values(array_filter($bloques, static function ($b) { return (bool) $b['lineas']; }));
        return sin_nulos([
            'id' => $t($i, 'id', 60), 'titulo' => $t($i, 'titulo', 80), 'gancho' => $t($i, 'gancho', 300), 'se_ve' => $t($i, 'se_ve', 600),
            'duracion' => $t($i, 'duracion', 40), 'edicion' => $t($i, 'edicion', 400), 'hace_falta' => $t($i, 'hace_falta', 400), 'grabar' => ($i['grabar'] ?? null) === 'si',
            'detalle' => $bloques ? ['titulo' => $t($i['detalle'], 'titulo', 80), 'intro' => $t($i['detalle'], 'intro', 600), 'bloques' => $bloques] : null,
            'estado' => in_array($i['estado'] ?? null, APARTADAS, true) ? $i['estado'] : null,
        ]);
    }, lista($c['ideas'] ?? null, 30));
    $pregunta = $c['pregunta'] ?? null;
    $guia = is_array($c['guia'] ?? null) ? $c['guia'] : [];
    $puntos = array_values(array_filter(array_map(static function ($p) { return texto($p, 300); }, array_slice((array) ($guia['puntos'] ?? []), 0, 10)), 'strlen'));
    $videos = [
        'titulo' => $t($c, 'titulo', 80), 'entrada' => $t($c, 'entrada', 600),
        'pregunta' => ['id' => $t($pregunta, 'id', 60), 'titulo' => $t($pregunta, 'titulo', 80), 'texto' => $t($pregunta, 'texto', 300), 'ayuda' => $t($pregunta, 'ayuda', 600)],
        'ideas' => $ideas,
        'guia' => $puntos ? ['titulo' => $t($guia, 'titulo', 80), 'puntos' => $puntos] : null,
    ];
    $ids = array_merge([$videos['pregunta']['id']], array_column($ideas, 'id'));
    $vale = $videos['titulo'] !== '' && $videos['pregunta']['texto'] !== '' && $ideas && count(array_unique($ids)) === count($ids);
    foreach ($ideas as $i) $vale = $vale && $i['titulo'] !== '' && $i['gancho'] !== '';
    foreach ($ids as $id) $vale = $vale && es_video($id) && id_valido($id);
    if (!$vale) fallo('Lista no válida', 400);
    guardar_videos($videos);
    avisar_pronto();
    contestar(['ideas' => count($ideas)]);
}

/** Los hashtags que se publican con cada pieza. Sustituye la lista entera; no toca versiones, decisiones ni fechas. */
function subir_hashtags(?array $c): void
{
    $piezas = $c['piezas'] ?? null;
    if (!is_array($piezas) || !$piezas) fallo('Falta la lista', 400);
    $malas = [];
    foreach ($piezas as $id => $valor) {
        $suyos = is_string($valor) ? preg_split('/\s+/u', trim($valor)) : [''];
        $vale = id_valido((string) $id) && count($suyos) <= 5 && count(array_unique($suyos)) === count($suyos);
        foreach ($suyos as $uno) $vale = $vale && preg_match('/^#[\p{L}\p{N}_]{1,60}$/uD', $uno);
        if ($vale) $piezas[$id] = implode(' ', $suyos);
        else $malas[] = $id;
    }
    if ($malas || count($piezas) > 300) fallo('Lista no válida: ' . mb_substr(implode(', ', $malas), 0, 300), 400);
    orden('SET', clave('hashtags'), a_json((object) $piezas));
    contestar(['piezas' => count($piezas)]);
}

function pedir_clip(string $id, ?array $c): void
{
    $version = texto($c['version'] ?? null, 64);
    $bytes = entero($c['bytes'] ?? null, PHP_INT_MAX);
    if (!es_clip($id) || !version_valida($version) || $bytes < 1) fallo('Vídeo no válido', 400);
    try {
        contestar(['url' => subir_clip($id, $version, $bytes), 'trozo' => TROZO]);
    } catch (SinSitio $e) {
        fallo($e->getMessage(), 409);
    }
}

function automatizacion(string $metodo, array $r): void
{
    if (!es_automatizacion()) no_encontrado();
    if ($r === ['avisar'] && $metodo === 'POST') contestar(repartir_avisos());
    if ($r === ['avisar'] && $metodo === 'GET') contestar(estado_de_avisos());
    if ($r === ['videos'] && $metodo === 'PUT') subir_videos(cuerpo());
    if ($r === ['hashtags'] && $metodo === 'PUT') subir_hashtags(cuerpo());
    if ($r === ['envios'] && $metodo === 'GET') contestar(por_recoger());
    if ($r[0] === 'envios' && count($r) === 2) admin_envio($metodo, $r[1], cuerpo());
    if ($r === ['actividad'] && $metodo === 'DELETE') {
        orden('DEL', clave('actividad-aparatos'), clave('actividad-primero'), clave('actividad-hueco'));
        contestar(['soltados' => true]);
    }
    if ($r === ['piezas'] && $metodo === 'GET') {
        $todo = leer_piezas();
        contestar(['piezas' => $todo['piezas'], 'estilos' => $todo['estilos'], 'web' => $todo['web'], 'ideas' => $todo['ideas'], 'videos' => $todo['videos']]);
    }
    $id = $r[1] ?? '';
    if ($r[0] !== 'piezas' || !id_valido($id)) no_encontrado();
    switch ("$metodo " . ($r[2] ?? '') . count($r)) {
        case 'PUT 2': subir_pieza($id, cuerpo());
            // no break
        case 'PATCH 2': cambiar_pieza($id, cuerpo());
            // no break
        case 'POST video3': pedir_clip($id, cuerpo());
            // no break
        case 'DELETE 2':
            if (es_clip($id)) limpiar_clips($id);
            borrar_pieza($id);
            contestar(['borrada' => $id]);
            // no break
        case 'PUT laminas4': subir_lamina($id, $r[3]);
            // no break
        case 'POST mensajes3': contestar_equipo($id, cuerpo());
            // no break
        case 'DELETE mensajes3':
            $mensajes = cuerpo()['mensajes'] ?? null;
            if (!is_array($mensajes) || !$mensajes) fallo('Faltan los mensajes', 400);
            contestar(['retirados' => retirar_mensajes($id, array_map('strval', array_filter($mensajes, 'is_scalar')))]);
    }
    no_encontrado();
}

/* ---------- Entrada ---------- */

$ruta = explode('/', trim((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/'));
if (array_shift($ruta) !== 'estudio') no_encontrado(); // solo se llega por /estudio
$metodo = $_SERVER['REQUEST_METHOD'] === 'HEAD' ? 'GET' : $_SERVER['REQUEST_METHOD'];
try {
    if (!$ruta) documento(hay_sesion() ? 'dentro' : 'fuera');
    if ($ruta[0] === 'e' && count($ruta) === 2) {
        // Al mandarlo por un chat se le puede pegar un punto o un paréntesis al final.
        $llave = substr(rawurldecode($ruta[1]), 0, 43);
        if (!hash_equals(HUELLA_ENLACE, hash('sha256', $llave))) documento('fuera');
        $caduca = time() + SESION_SEGUNDOS;
        poner_cookie("$caduca." . firma_sesion($caduca), $caduca);
        documento('dentro');
    }
    if ($ruta === ['salir'] && $metodo === 'POST') {
        if (mismo_origen()) poner_cookie('', 1);
        header('Location: /estudio', true, 303);
        exit;
    }
    if ($ruta[0] === 'archivo') archivo_firmado($metodo, implode('/', array_slice($ruta, 1)));
    if ($ruta[0] === 'admin') automatizacion($metodo, array_slice($ruta, 1) ?: ['']);
    app_privada($metodo, $ruta);
} catch (Throwable $e) {
    error_log('estudio: ' . $e->getMessage());
    fallo('Error al guardar', 503);
}
