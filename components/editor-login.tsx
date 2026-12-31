import { KeyRound, LockKeyhole, Smartphone } from 'lucide-react'

export function EditorLogin({ error }: { error: boolean }) {
  return (
    <main className="editor-login-page">
      <section className="editor-login-card">
        <div className="editor-login-icon"><Smartphone /></div>
        <span>Solo Andrea y Alejandro</span>
        <h1>Actualizar el viaje</h1>
        <p>Entra desde el móvil para cambiar lo que ve la familia sin necesidad de abrir el ordenador.</p>
        <form action="/api/editor/login" method="post">
          <label htmlFor="editor-password">Clave de edición</label>
          <div><KeyRound /><input id="editor-password" name="password" type="password" autoComplete="current-password" required placeholder="Tu clave privada" /></div>
          {error && <p className="editor-login-error">La clave no es correcta o ha habido demasiados intentos.</p>}
          <button type="submit">Entrar al panel <LockKeyhole /></button>
        </form>
        <small><LockKeyhole /> Este acceso permite modificar la información del viaje. No lo compartas con la familia.</small>
      </section>
    </main>
  )
}
