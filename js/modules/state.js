// ═══════════════════════════════════════════════════════════════════════════════
// state.js — Estado global reactivo de la aplicación
// ─────────────────────────────────────────────────────────────────────────────
// Centralizo todo el estado en un único objeto exportable. Cualquier módulo
// puede importarlo, leerlo y mutarlo. Después de mutar, llamo a render()
// para reflejar los cambios en la UI.
//
// Patrón: muto state → llamo render() → render() lee state → regenera HTML
// ═══════════════════════════════════════════════════════════════════════════════

const state = {
  // ── Navegación ──
  screen: "select",       // "config" | "select" | "dashboard"
  viewMode: "board",      // "board" (misiones) | "leaderboard" (ranking)

  // ── Usuario actual ──
  currentUser: null,      // Objeto del TEAM seleccionado, o null

  // ── Datos de misiones (sincronizados con Firebase) ──
  tasks: [],

  // ── Filtros activos ──
  filter: "all",          // "all" | "available" | "in_progress" | "completed"
  phaseFilter: "all",     // "all" | "pre" | "hack"

  // ── Notificaciones temporales ──
  notifications: [],      // Array de { id, msg, type, removing }

  // ── Celebración (overlay al completar misión) ──
  celebration: null,      // Objeto de tarea completada, o null

  // ── Modal para agregar nueva tarea ──
  showAddModal: false,    // true = mostrar el formulario de nueva misión

  // ── Confirmación de eliminación ──
  confirmDelete: null,    // ID de la tarea pendiente de confirmación, o null

  // ── Estado de Firebase ──
  firebaseReady: false,
  configError: null,
};

export default state;
