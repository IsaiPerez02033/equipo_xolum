// ═══════════════════════════════════════════════════════════════════════════════
// actions.js — Lógica de negocio (claim, complete, release, add, delete)
// ─────────────────────────────────────────────────────────────────────────────
// Cada función valida las precondiciones, llama a Firebase para persistir
// el cambio y emite una notificación local. Firebase se encarga de propagar
// el cambio a todos los clientes conectados.
//
// NUEVAS ACCIONES:
//   - addTask()        → Crea una misión nueva con dificultad seleccionada
//   - requestDelete()  → Pide confirmación antes de eliminar
//   - confirmDelete()  → Ejecuta la eliminación tras confirmación
//   - cancelDelete()   → Cancela la eliminación pendiente
//   - toggleAddModal() → Abre/cierra el formulario de nueva misión
// ═══════════════════════════════════════════════════════════════════════════════

import state from "./state.js";
import { updateTask, createTask, removeTask, resetFirstLoad } from "./firebase.js";
import { addNotification } from "./notifications.js";
import { getTaskPoints } from "./computed.js";
import { DIFFICULTY_SCALE } from "../config/tasks.js";

// Guardo la referencia a render() que me pasan desde app.js
let renderCallback = null;

/**
 * Registro la función de render para poder llamarla después de cada acción.
 */
export function setRenderCallback(fn) {
  renderCallback = fn;
}

// ─────────────────────────────────────────────────────────────────────────────
// ACCIONES ORIGINALES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Selecciono un personaje y entro al dashboard.
 */
export function selectUser(user) {
  state.currentUser = user;
  state.screen = "dashboard";
  resetFirstLoad();
  if (renderCallback) renderCallback();
}

/**
 * Tomo una misión disponible y la asigno a mi usuario.
 */
export function claimTask(taskId) {
  if (!state.currentUser) {
    return addNotification("Selecciona personaje primero", "warn");
  }
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task || task.status !== "available") return;

  updateTask(taskId, {
    status: "in_progress",
    assignee: state.currentUser.id,
  });
  addNotification(`⚡ Tomaste: ${task.name}`, "claim");
}

/**
 * Completo una misión que tengo asignada.
 * Muestro overlay de celebración con confeti durante 3.2 segundos.
 */
export function completeTask(taskId) {
  if (!state.currentUser) return;
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task || task.status !== "in_progress" || task.assignee !== state.currentUser.id) return;

  updateTask(taskId, {
    status: "completed",
    completedAt: Date.now(),
  });

  // Muestro la celebración con los puntos calculados por dificultad
  state.celebration = { ...task, _points: getTaskPoints(task) };
  if (renderCallback) renderCallback();

  setTimeout(() => {
    state.celebration = null;
    if (renderCallback) renderCallback();
  }, 3200);

  addNotification(`🏆 +${getTaskPoints(task)}XP — ${task.name}`, "complete");
}

/**
 * Libero una misión que tenía asignada, devolviéndola al pool.
 */
export function releaseTask(taskId) {
  if (!state.currentUser) return;
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task || task.status !== "in_progress" || task.assignee !== state.currentUser.id) return;

  updateTask(taskId, {
    status: "available",
    assignee: null,
  });
  addNotification("Tarea liberada", "warn");
}

/**
 * Cierro sesión y vuelvo a la pantalla de selección de personaje.
 */
export function logout() {
  state.currentUser = null;
  state.screen = "select";
  state.showAddModal = false;
  state.confirmDelete = null;
  if (renderCallback) renderCallback();
}

// ─────────────────────────────────────────────────────────────────────────────
// NUEVAS ACCIONES: CREAR Y ELIMINAR TAREAS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Abre o cierra el modal de nueva misión.
 */
export function toggleAddModal() {
  state.showAddModal = !state.showAddModal;
  // Si cierro el modal, también cancelo cualquier eliminación pendiente
  if (!state.showAddModal) {
    state.confirmDelete = null;
  }
  if (renderCallback) renderCallback();
}

/**
 * Creo una nueva misión y la persisto en Firebase.
 * Genero un ID único basado en timestamp para evitar colisiones.
 *
 * @param {Object} formData — Datos del formulario: { name, desc, difficulty, type, phase }
 * @returns {boolean} true si se creó correctamente, false si hubo error de validación
 */
export function addTask(formData) {
  if (!state.currentUser) {
    addNotification("Selecciona personaje primero", "warn");
    return false;
  }

  // ── Validaciones ──
  const name = (formData.name || "").trim();
  const desc = (formData.desc || "").trim();
  const difficulty = formData.difficulty;
  const type = formData.type;
  const phase = formData.phase;

  if (!name) {
    addNotification("La misión necesita un nombre", "warn");
    return false;
  }
  if (name.length > 120) {
    addNotification("El nombre es demasiado largo (máx 120 caracteres)", "warn");
    return false;
  }
  if (!desc) {
    addNotification("Agrega una descripción", "warn");
    return false;
  }
  if (!DIFFICULTY_SCALE[difficulty]) {
    addNotification("Selecciona una dificultad válida", "warn");
    return false;
  }
  if (!["main", "side", "boss"].includes(type)) {
    addNotification("Selecciona un tipo de misión válido", "warn");
    return false;
  }
  if (!["pre", "hack"].includes(phase)) {
    addNotification("Selecciona una fase válida", "warn");
    return false;
  }

  // ── Genero ID único ──
  // Uso "c_" + timestamp + random para diferenciar de las tareas iniciales ("t01", "t02"...)
  const id = "c_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);

  // ── Construyo el objeto de tarea ──
  const newTask = {
    id,
    name,
    desc,
    difficulty,
    type,
    phase,
    status: "available",
    assignee: null,
    completedAt: null,
    createdBy: state.currentUser.id,  // Registro quién la creó
  };

  // ── Persisto en Firebase ──
  createTask(newTask);

  // ── Cierro el modal y notifico ──
  state.showAddModal = false;
  if (renderCallback) renderCallback();

  const pts = getTaskPoints(newTask);
  addNotification(`📝 Nueva misión: ${name} (+${pts}XP)`, "complete");
  return true;
}

/**
 * Inicio el flujo de eliminación pidiendo confirmación.
 * Guardo el ID de la tarea en state.confirmDelete y re-renderizo
 * para que la tarjeta muestre los botones de confirmar/cancelar.
 *
 * Reglas de eliminación:
 *   - Solo puedo eliminar tareas que están "available" (nadie trabajando)
 *   - O tareas que yo mismo creé (createdBy === mi id)
 *   - No puedo eliminar tareas que otro tiene in_progress
 *
 * @param {string} taskId — ID de la tarea a eliminar
 */
export function requestDelete(taskId) {
  if (!state.currentUser) return;
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return;

  // Valido que pueda eliminarla
  if (task.status === "in_progress" && task.assignee !== state.currentUser.id) {
    addNotification(`🔒 No puedes eliminar una tarea que ${task.assignee} tiene en progreso`, "warn");
    return;
  }
  if (task.status === "completed") {
    addNotification("No puedes eliminar una tarea ya completada", "warn");
    return;
  }

  // Marco como pendiente de confirmación
  state.confirmDelete = taskId;
  if (renderCallback) renderCallback();
}

/**
 * Confirmo y ejecuto la eliminación de la tarea pendiente.
 */
export function confirmDelete() {
  if (!state.confirmDelete) return;
  const task = state.tasks.find((t) => t.id === state.confirmDelete);
  if (!task) {
    state.confirmDelete = null;
    if (renderCallback) renderCallback();
    return;
  }

  // Elimino de Firebase
  removeTask(state.confirmDelete);

  addNotification(`🗑️ Eliminada: ${task.name}`, "warn");
  state.confirmDelete = null;
  if (renderCallback) renderCallback();
}

/**
 * Cancelo la eliminación pendiente sin hacer nada.
 */
export function cancelDelete() {
  state.confirmDelete = null;
  if (renderCallback) renderCallback();
}
