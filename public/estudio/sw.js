// Solo recibe los avisos. No guarda páginas ni imágenes en el móvil.
addEventListener('install', () => skipWaiting())
addEventListener('activate', (evento) => evento.waitUntil(clients.claim()))

/** Confirma que el aviso ha llegado a la pantalla. Si no hay red, se pierde y no pasa nada. */
async function decirMostrado() {
  try {
    const suscripcion = await registration.pushManager.getSubscription()
    if (!suscripcion) return
    await fetch('/estudio/avisos', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: suscripcion.endpoint }) })
  } catch { /* el aviso ya se ha visto */ }
}

addEventListener('push', (evento) => {
  let aviso = {}
  try { aviso = evento.data?.json() ?? {} } catch { /* se avisa igual: el iPhone retira el permiso a quien no lo hace */ }
  evento.waitUntil(Promise.all([
    registration.showNotification(aviso.titulo ?? 'Hay algo nuevo por ver', {
      body: aviso.texto ?? 'Toca para verlo.', icon: '/estudio/icono-180.png', lang: 'es', tag: 'novedades', renotify: true,
    }).then(decirMostrado),
    aviso.total && navigator.setAppBadge?.(aviso.total).catch(() => {}),
  ]))
})

addEventListener('notificationclick', (evento) => {
  evento.notification.close()
  evento.waitUntil((async () => {
    const [abierta] = await clients.matchAll({ type: 'window', includeUncontrolled: true })
    if (!abierta) return clients.openWindow('/estudio#avisos')
    await abierta.focus()
    abierta.postMessage('avisos')
  })())
})
