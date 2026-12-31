<?php
// La base de datos: un archivo SQLite en la carpeta privada, sin servicios de fuera. Se le habla con las mismas
// órdenes que a Redis, que es lo que usaba la app, para guardar lo mismo y de la misma forma. PHP 7.4 o superior.
declare(strict_types=1);

const SOLO_LEEN = ['GET', 'HGET', 'HGETALL', 'HKEYS', 'HEXISTS', 'EXISTS', 'LRANGE', 'ZRANGE'];

function base(): PDO
{
    static $base = null;
    if ($base) return $base;
    $archivo = carpeta_privada() . '/base.sqlite';
    $nueva = !is_file($archivo);
    $conexion = new PDO("sqlite:$archivo", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 10]);
    if ($nueva) {
        @chmod($archivo, 0600);
        // `campo` es nulo en las listas; `orden` es la puntuación en los conjuntos ordenados.
        $conexion->exec('CREATE TABLE IF NOT EXISTS datos (n INTEGER PRIMARY KEY AUTOINCREMENT, clave TEXT NOT NULL, campo TEXT, valor TEXT NOT NULL, orden REAL, UNIQUE (clave, campo));
            CREATE TABLE IF NOT EXISTS caducan (clave TEXT PRIMARY KEY, cuando INTEGER NOT NULL)');
    }
    return $base = $conexion;
}

/** Varias órdenes de una vez: se hacen todas o ninguna, y nadie ve la base a medias. */
function redis(array ...$ordenes): array
{
    $base = base();
    $escribe = (bool) array_diff(array_column($ordenes, 0), SOLO_LEEN);
    $base->exec($escribe ? 'BEGIN IMMEDIATE' : 'BEGIN');
    try {
        if ($escribe) {
            // Lo caducado se quita antes de escribir; al leer basta con no verlo.
            $viejas = consulta('SELECT clave FROM caducan WHERE cuando <= ?', time())->fetchAll(PDO::FETCH_COLUMN);
            foreach ($viejas as $clave) borrar_clave($clave);
        }
        $respuestas = array_map(static function (array $orden) {
            $partes = array_map('strval', array_slice($orden, 1));
            return hacer((string) $orden[0], array_shift($partes), $partes);
        }, $ordenes);
        $base->exec('COMMIT');
        return $respuestas;
    } catch (Throwable $e) {
        $base->exec('ROLLBACK');
        throw $e;
    }
}

/** Para lo que lee, piensa y escribe: de uno en uno, sin que otro se cuele en medio. */
function de_uno_en_uno(callable $accion)
{
    $candado = fopen(carpeta_privada() . '/candado', 'c');
    if (!$candado || !flock($candado, LOCK_EX)) throw new RuntimeException('No se puede cerrar el candado');
    try {
        return $accion();
    } finally {
        fclose($candado);
    }
}

function consulta(string $sql, ...$datos): PDOStatement
{
    static $preparadas = [];
    $q = $preparadas[$sql] = $preparadas[$sql] ?? base()->prepare($sql);
    $q->closeCursor();
    foreach ($datos as $i => $dato) $q->bindValue($i + 1, $dato, is_int($dato) ? PDO::PARAM_INT : ($dato === null ? PDO::PARAM_NULL : PDO::PARAM_STR));
    $q->execute();
    return $q;
}

function borrar_clave(string $clave): int
{
    consulta('DELETE FROM caducan WHERE clave = ?', $clave);
    return consulta('DELETE FROM datos WHERE clave = ?', $clave)->rowCount() > 0 ? 1 : 0;
}

/** El trozo de una lista que va de un puesto a otro; los negativos cuentan desde el final. */
function tramo(array $lista, int $desde, int $hasta): array
{
    $n = count($lista);
    $desde = max(0, $desde < 0 ? $n + $desde : $desde);
    $hasta = $hasta < 0 ? $n + $hasta : $hasta;
    return $hasta < $desde ? [] : array_slice($lista, $desde, $hasta - $desde + 1);
}

function hacer(string $orden, string $clave, array $p)
{
    $viva = ' AND NOT EXISTS (SELECT 1 FROM caducan WHERE caducan.clave = datos.clave AND cuando <= ' . time() . ')';
    $uno = static function (string $campo) use ($clave, $viva): ?string {
        // fetchAll cierra la lectura: a medias, no dejaría escribir a los demás.
        $filas = consulta("SELECT valor FROM datos WHERE clave = ? AND campo = ?$viva", $clave, $campo)->fetchAll(PDO::FETCH_COLUMN);
        return $filas ? (string) $filas[0] : null;
    };
    $columna = static function (string $que, string $por = 'n') use ($clave, $viva): array {
        return array_map('strval', consulta("SELECT $que FROM datos WHERE clave = ?$viva ORDER BY $por", $clave)->fetchAll(PDO::FETCH_COLUMN));
    };
    $poner = static function (string $campo, string $valor, $puesto = null) use ($clave): void {
        if (consulta('UPDATE datos SET valor = ?, orden = CAST(? AS REAL) WHERE clave = ? AND campo = ?', $valor, $puesto, $clave, $campo)->rowCount()) return;
        consulta('INSERT INTO datos (clave, campo, valor, orden) VALUES (?, ?, ?, CAST(? AS REAL))', $clave, $campo, $valor, $puesto);
    };
    $caduca = static function (int $segundos) use ($clave): void {
        consulta('INSERT OR REPLACE INTO caducan (clave, cuando) VALUES (?, ?)', $clave, time() + $segundos);
    };
    switch ($orden) {
        case 'GET': return $uno('');
        case 'SET':
            if (in_array('NX', $p, true) && $uno('') !== null) return null;
            borrar_clave($clave);
            $poner('', $p[0]);
            $ex = array_search('EX', $p, true);
            if ($ex) $caduca((int) $p[$ex + 1]);
            return 'OK';
        case 'INCR':
            $n = (int) $uno('') + 1;
            $poner('', (string) $n);
            return $n;
        case 'DEL':
            return array_sum(array_map('borrar_clave', array_merge([$clave], $p)));
        case 'EXISTS': return $columna('1') ? 1 : 0;
        case 'EXPIRE':
            if (!$columna('1')) return 0;
            $caduca((int) $p[0]);
            return 1;
        case 'PERSIST': return consulta('DELETE FROM caducan WHERE clave = ?', $clave)->rowCount();
        case 'HGET': return $uno($p[0]);
        case 'HEXISTS': return $uno($p[0]) === null ? 0 : 1;
        case 'HKEYS': return $columna('campo');
        case 'HGETALL':
            $plana = [];
            foreach (consulta("SELECT campo, valor FROM datos WHERE clave = ?$viva ORDER BY n", $clave)->fetchAll(PDO::FETCH_NUM) as $fila) array_push($plana, (string) $fila[0], (string) $fila[1]);
            return $plana;
        case 'HSET':
            for ($i = 0; $i + 1 < count($p); $i += 2) $poner($p[$i], $p[$i + 1]);
            return intdiv(count($p), 2);
        case 'HDEL':
            $quitados = 0;
            foreach ($p as $campo) $quitados += consulta('DELETE FROM datos WHERE clave = ? AND campo = ?', $clave, $campo)->rowCount();
            return $quitados;
        case 'SADD':
            foreach ($p as $miembro) $poner($miembro, $miembro);
            return count($p);
        case 'RPUSH':
            foreach ($p as $valor) consulta('INSERT INTO datos (clave, valor) VALUES (?, ?)', $clave, $valor);
            return count($p);
        case 'LRANGE': return tramo($columna('valor'), (int) $p[0], (int) $p[1]);
        case 'LTRIM':
            $filas = array_map('intval', $columna('n'));
            foreach (array_diff($filas, tramo($filas, (int) $p[0], (int) $p[1])) as $n) consulta('DELETE FROM datos WHERE n = ?', $n);
            return 'OK';
        case 'LREM': // solo hace falta quitar uno, desde el principio o desde el final
            return consulta('DELETE FROM datos WHERE n = (SELECT ' . ((int) $p[0] < 0 ? 'max' : 'min') . '(n) FROM datos WHERE clave = ? AND valor = ?)', $clave, $p[1])->rowCount();
        case 'ZADD':
            for ($i = 0; $i + 1 < count($p); $i += 2) $poner($p[$i + 1], $p[$i + 1], $p[$i]);
            return intdiv(count($p), 2);
        case 'ZRANGE': return tramo($columna('campo', 'orden, campo'), (int) $p[0], (int) $p[1]);
        case 'ZREMRANGEBYSCORE': return consulta('DELETE FROM datos WHERE clave = ? AND orden BETWEEN CAST(? AS REAL) AND CAST(? AS REAL)', $clave, $p[0], $p[1])->rowCount();
    }
    throw new RuntimeException("Orden desconocida: $orden");
}
