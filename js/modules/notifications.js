// ═══════════════════════════════════════════════════════════════════════════════
// notifications.js — Sistema de notificaciones temporales
// ─────────────────────────────────────────────────────────────────────────────
// Manejo notificaciones tipo "toast" que aparecen en la esquina superior
// derecha y desaparecen automáticamente después de 4 segundos.
//
// El flujo de vida de una notificación es:
//   1. Creo la notificación → slideInRight
//   2. A los 4s marco removing=true → slideOutRight
//   3. A los 4.35s la elimino del array
//
// Importo render como callback para re-dibujar la UI en cada cambio.
// ═══════════════════════════════════════════════════════════════════════════════

import state from "./state.js";

// Contador auto-incremental para IDs únicos de notificación
let notifId = 0;

// Guardo la referencia a render() que me pasan desde app.js
let renderCallback = null;

/**
 * Registro la función de render para poder llamarla desde aquí.
 * La llamo una sola vez durante el arranque de la app.
 */
export function setRenderCallback(fn) {
  renderCallback = fn;
}

/**
 * Agrego una notificación temporal al stack.
 * @param {string} msg  — Texto a mostrar
 * @param {string} type — Tipo visual: "info" | "claim" | "complete" | "warn"
 */
export function addNotification(msg, type = "info") {
  const id = ++notifId;

  // Agrego al array de estado
  state.notifications.push({ id, msg, type, removing: false });
  if (renderCallback) renderCallback();

  // Después de 4 segundos, inicio la animación de salida
  setTimeout(() => {
    const n = state.notifications.find((n) => n.id === id);
    if (n) {
      n.removing = true;
      if (renderCallback) renderCallback();
    }

    // 350ms después (duración de slideOutRight), elimino del array
    setTimeout(() => {
      state.notifications = state.notifications.filter((n) => n.id !== id);
      if (renderCallback) renderCallback();
    }, 350);
  }, 4000);
}
