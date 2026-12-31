// Archivo de arranque para un alojamiento con Node.js y Passenger (Dinahosting: Hosting > Servidor > Otras
// aplicaciones). Va en la raíz del proyecto ya compilado. El puerto lo pone el servidor: con 0 elige uno libre.
const { createServer } = require('node:http')
const next = require('next')

const app = next({ dev: false, dir: process.env.V2J_RAIZ ?? __dirname })
app.prepare().then(() => {
  const servidor = createServer(app.getRequestHandler())
  servidor.listen(Number(process.env.PORT ?? 0), () => console.log('Web lista en el puerto', servidor.address().port))
})
