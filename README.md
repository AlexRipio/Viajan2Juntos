# Viajan2Juntos

Blog personal de viajes de Andrea y Alejandro. La portada reúne todas las aventuras y cada viaje tiene su propia página editorial.

## Estructura

- `/`: portada de Viajan2Juntos.
- `/viajes`: archivo de viajes.
- `/viajes/costa-rica-2026`: itinerario público y visual de Costa Rica.
- `/seguro-de-viaje`: landing editorial y cotizador horizontal oficial de IATI.
- `/familia`: acceso privado.
- `/familia/costa-rica-2026`: seguimiento horario, mapa, hoteles y vuelos.

## Desarrollo

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev
```

## Producción

```bash
npm run build
npm start
```

La zona privada necesita dos variables de entorno:

- `FAMILY_PASSWORD`: contraseña compartida de la familia.
- `AUTH_SECRET`: secreto largo utilizado para firmar la sesión.

### Publicar en un alojamiento con Apache y PHP

`node scripts/web-estatica.mjs` deja en `web-publica/` la web entera, con la app de revisión y la zona familiar en PHP
(`servidor-php/`). Se sube a la carpeta pública. Los datos quedan en `v2j-privado/`, por encima de ella: la base
(`base.sqlite`), las fotos y los vídeos de la app, y `config.php`. Hace falta PHP 7.4 con `pdo_sqlite`, `curl` y `openssl`,
y una tarea cada minuto con `php api/_avisar.php` para los avisos al móvil. Ahí no valen las variables de más abajo.

### Revisión de publicaciones

`/estudio` es una página privada para revisar y aprobar publicaciones antes de lanzarlas. No se
enlaza desde ninguna parte, no se indexa y no carga publicidad ni analítica. Las piezas y sus
imágenes se guardan en Redis y solo se sirven con la sesión abierta.

- `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` (o `KV_REST_API_URL` y `KV_REST_API_TOKEN`): base de datos. También valen con un prefijo delante, que es como los guarda Vercel si ya existían los de una base anterior; en ese caso manda la que lleva prefijo. Sin base no se ven las piezas.
- `AUTH_SECRET`: firma la sesión, que dura 90 días.
- `ESTUDIO_CLAVE`: clave de acceso. Si no existe, vale `EDITOR_PASSWORD`. Al cambiarla se cierran las sesiones.
- `ESTUDIO_TOKEN`: token de 32 caracteres o más para subir piezas con `scripts/estudio.mjs`. También vale el token cuya huella SHA-256 está en `data/estudio-auth.ts`.

Se entra con la clave o con un enlace secreto (`/estudio#entrar=…`). En el código solo está la huella de
esa llave: para anular el enlace, genera otra llave de 32 bytes y cambia `HUELLA_ENLACE`. Quien ya haya
entrado sigue dentro hasta que cambie la clave o `AUTH_SECRET`.

Las notas de voz se pasan a texto en la propia función, sin servicios externos ni coste por uso, con
[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) (Apache 2.0) y el modelo FastConformer para español
de NVIDIA. `scripts/modelo-voz.mjs` lo descarga antes del build y comprueba su huella. El audio no se
guarda, solo el texto que se envía.

Este repositorio es público: no subas aquí piezas sin publicar.

### Planificador de las guías

El precio de los vuelos sale de la Aviasales Data API. Necesita `TRAVELPAYOUTS_TOKEN` en el servidor; sin ella, el
planificador funciona igual y enseña solo los enlaces a los buscadores.

## Afiliación IATI

- El componente del cotizador carga el script oficial al montarse con el colaborador `85259934961431`; así también se inicializa al llegar mediante navegación interna.
- `IatiButtonWidget`, `IatiHorizontalWidget` e `IatiVerticalWidget` están disponibles en `components/iati-widgets.tsx`.
- Los formatos horizontal y vertical comparten `id="mini-form-policy"`; nunca deben renderizarse juntos ni repetirse en una página.
- La landing utiliza el horizontal. El vertical queda preparado para una columna estrecha existente y no debe crear una sidebar nueva.
- `IatiContextualText` enlaza automáticamente menciones editoriales inequívocas del seguro y `IatiSidebarCard` usa la columna lateral existente de las guías sin duplicar el cotizador.
- Todos los enlaces propios y fallbacks conservan la URL oficial completa y se marcan como patrocinados.

## Publicidad

La integración de Google AdSense utiliza anuncios manuales y adaptables dentro del
contenido. El proyecto incluye los identificadores de Viajan2Juntos y permite
sobrescribirlos mediante estas variables:

- `NEXT_PUBLIC_GOOGLE_ADSENSE_ENABLED`: `false` para apagar todos los anuncios.
- `NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT`: identificador con formato `ca-pub-0000000000000000`.
- `NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_CONTENT`: identificador numérico de la unidad de anuncio adaptable.

Al configurar el cliente se genera automáticamente `/ads.txt`. Antes de activar la
publicidad en producción debe publicarse desde AdSense un mensaje europeo mediante
una CMP certificada por Google. Para volver a una web sin anuncios basta con cambiar
`NEXT_PUBLIC_GOOGLE_ADSENSE_ENABLED` a `false` y desplegar de nuevo.
