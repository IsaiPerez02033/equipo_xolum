// ═══════════════════════════════════════════════════════════════════════════════
// firebase.js — Conexión, listeners y escritura en Firebase Realtime Database
// ─────────────────────────────────────────────────────────────────────────────
// Este módulo se encarga de:
//   1. Inicializar la app de Firebase con la config proporcionada
//   2. Sembrar las tareas iniciales si la base está vacía
//   3. Escuchar cambios en tiempo real (on "value")
//   4. Detectar cambios de otros usuarios y generar notificaciones
//   5. Exponer funciones para escribir, eliminar y resetear tareas
//
// Uso la versión "compat" del SDK de Firebase porque la cargo como script
// global en el HTML (sin bundler). Accedo a ella vía window.firebase.
// ═══════════════════════════════════════════════════════════════════════════════

import state from "./state.js";
import { TEAM } from "../config/team.js";
import { INITIAL_TASKS } from "../config/tasks.js";
import { addNotification } from "./notifications.js";
import { getTaskPoints } from "./computed.js";

// ── Referencias a Firebase que inicializo en initFirebase() ──
let db = null;
let tasksRef = null;

// Bandera para ignorar notificaciones en la primera carga de datos
let isFirstLoad = true;

// Guardo la referencia a render() que me pasan desde app.js
let renderCallback = null;

/**
 * Registro la función de render para poder llamarla tras cada cambio.
 */
export function setRenderCallback(fn) {
  renderCallback = fn;
}

/**
 * Inicializo Firebase y comienzo a escuchar la base de datos.
 * Si la colección "susvi-quest/tasks" no existe, siembro las tareas iniciales.
 *
 * @param {Object} config — Objeto de configuración de Firebase
 */
export function initFirebase(config) {
  try {
    // Inicializo la app de Firebase con las credenciales
    const app = window.firebase.initializeApp(config);
    db = window.firebase.database();
    tasksRef = db.ref("susvi-quest/tasks");

    // Verifico si ya hay datos; si no, siembro el catálogo inicial
    tasksRef.once("value").then((snap) => {
      if (!snap.exists()) {
        const taskMap = {};
        INITIAL_TASKS.forEach((t) => {
          taskMap[t.id] = t;
        });
        tasksRef.set(taskMap);
      }
    });

    // Escucho cambios en tiempo real — este listener se dispara cada vez
    // que cualquier usuario modifica cualquier tarea
    tasksRef.on("value", (snap) => {
      const data = snap.val();
      if (data) {
        const newTasks = Object.values(data);

        // Detecto cambios para notificar al usuario actual
        // (salto la primera carga para no spamear notificaciones)
        if (!isFirstLoad && state.currentUser) {
          detectChanges(state.tasks, newTasks);
        }
        isFirstLoad = false;

        // Actualizo el estado global y re-renderizo
        state.tasks = newTasks;
        if (renderCallback) renderCallback();
      }
    });

    // Marco Firebase como listo y paso a la pantalla de selección
    state.firebaseReady = true;
    state.screen = "select";
    if (renderCallback) renderCallback();
  } catch (e) {
    state.configError = "Error al conectar: " + e.message;
    if (renderCallback) renderCallback();
  }
}

/**
 * Comparo el estado anterior y el nuevo para detectar qué cambió.
 * Solo notifico si el cambio lo hizo OTRO usuario (no yo mismo).
 *
 * @param {Array} oldTasks — Array de tareas antes del cambio
 * @param {Array} newTasks — Array de tareas después del cambio
 */
function detectChanges(oldTasks, newTasks) {
  // Creo un mapa indexado por id para búsqueda rápida O(1)
  const oldMap = {};
  oldTasks.forEach((t) => { oldMap[t.id] = t; });

  // Detecto tareas nuevas que no existían antes (creadas por otro jugador)
  newTasks.forEach((nt) => {
    const ot = oldMap[nt.id];

    // Si es una tarea completamente nueva y no la creé yo
    if (!ot && nt.createdBy && nt.createdBy !== state.currentUser?.id) {
      const who = TEAM.find((m) => m.id === nt.createdBy);
      if (who) {
        addNotification(`📝 ${who.name} creó: ${nt.name}`, "claim");
      }
      return;
    }

    if (!ot) return;

    // Detecto cambios de status hechos por otros
    if (ot.status !== nt.status && nt.assignee !== state.currentUser?.id) {
      const who = TEAM.find((m) => m.id === nt.assignee);
      if (nt.status === "in_progress" && who) {
        addNotification(`${who.emoji} ${who.name} tomó: ${nt.name}`, "claim");
      }
      if (nt.status === "completed" && who) {
        const pts = getTaskPoints(nt);
        addNotification(`🏆 ${who.name} completó: ${nt.name} (+${pts}XP)`, "complete");
      }
    }
  });

  // Detecto tareas eliminadas por otro jugador
  const newMap = {};
  newTasks.forEach((t) => { newMap[t.id] = t; });
  oldTasks.forEach((ot) => {
    if (!newMap[ot.id]) {
      addNotification(`🗑️ Eliminada: ${ot.name}`, "warn");
    }
  });
}

/**
 * Actualizo campos específicos de una tarea en Firebase.
 * Firebase propaga el cambio a todos los clientes conectados.
 *
 * @param {string} taskId  — ID de la tarea (ej: "t01")
 * @param {Object} updates — Campos a actualizar
 */
export function updateTask(taskId, updates) {
  if (!tasksRef) return;
  tasksRef.child(taskId).update(updates);
}

/**
 * Creo una tarea nueva directamente en Firebase.
 * El listener on("value") propagará el cambio a todos.
 *
 * @param {Object} taskData — Objeto completo de la tarea nueva
 */
export function createTask(taskData) {
  if (!tasksRef) return;
  tasksRef.child(taskData.id).set(taskData);
}

/**
 * Elimino una tarea de Firebase por su ID.
 * El listener on("value") detectará la ausencia y notificará.
 *
 * @param {string} taskId — ID de la tarea a eliminar
 */
export function removeTask(taskId) {
  if (!tasksRef) return;
  tasksRef.child(taskId).remove();
}

/**
 * Reseteo TODAS las misiones a su estado inicial.
 * Esto también elimina cualquier tarea creada por jugadores.
 * Pido confirmación porque es una acción destructiva.
 */
export function resetAllTasks() {
  if (!tasksRef) return;
  if (!confirm("⚠️ ¿Resetear TODAS las misiones? Esto elimina tareas personalizadas y no se puede deshacer.")) return;

  const taskMap = {};
  INITIAL_TASKS.forEach((t) => {
    taskMap[t.id] = t;
  });
  tasksRef.set(taskMap);
  addNotification("Todas las misiones reseteadas", "warn");
}

/**
 * Reseteo la bandera de primera carga para evitar notificaciones
 * fantasma cuando el usuario cambia de personaje.
 */
export function resetFirstLoad() {
  isFirstLoad = true;
}
