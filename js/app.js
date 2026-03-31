// ═══════════════════════════════════════════════════════════════════════════════
// app.js — Punto de entrada principal de SUSVI Quest Board
// ─────────────────────────────────────────────────────────────────────────────
// Orquesto el arranque de toda la aplicación:
//   1. Importo todos los módulos
//   2. Registro render() como callback en cada módulo
//   3. Expongo TODAS las acciones en window._actions para los onclick del HTML
//   4. Espero a que Firebase SDK cargue y lo inicializo
//
// NUEVAS ACCIONES EXPUESTAS:
//   - toggleAddModal, submitNewTask    → Crear tareas
//   - requestDelete, confirmDelete, cancelDelete → Eliminar tareas
//   - selectDifficulty, selectOption   → Helpers del formulario modal
//   - handleModalOverlayClick          → Cerrar modal al clickear fuera
// ═══════════════════════════════════════════════════════════════════════════════

// ── Configuración ──
import { FIREBASE_CONFIG } from "./config/firebase.config.js";
import { TEAM } from "./config/team.js";

// ── Módulos ──
import state from "./modules/state.js";
import { render } from "./modules/render.js";
import { initFirebase, resetAllTasks } from "./modules/firebase.js";
import { setRenderCallback as setRenderInFirebase } from "./modules/firebase.js";
import { setRenderCallback as setRenderInActions } from "./modules/actions.js";
import { setRenderCallback as setRenderInNotifs } from "./modules/notifications.js";
import {
  selectUser,
  claimTask,
  completeTask,
  releaseTask,
  logout,
  toggleAddModal,
  addTask,
  requestDelete,
  confirmDelete,
  cancelDelete,
} from "./modules/actions.js";

// ─────────────────────────────────────────────────────────────────────────────
// PASO 1: Registro render() como callback en todos los módulos
// ─────────────────────────────────────────────────────────────────────────────
setRenderInFirebase(render);
setRenderInActions(render);
setRenderInNotifs(render);

// ─────────────────────────────────────────────────────────────────────────────
// PASO 2: Expongo acciones y datos en window para los onclick inline
// ─────────────────────────────────────────────────────────────────────────────

// Datos del equipo (los necesito en el onclick de las tarjetas de personaje)
window._team = TEAM;

// Todas las acciones agrupadas en un solo namespace
window._actions = {

  // ── Acciones originales ──
  selectUser,
  claimTask,
  completeTask,
  releaseTask,
  logout,
  resetAllTasks,

  // ── Filtros (mutan state directamente y re-renderizan) ──
  setView(mode) {
    state.viewMode = mode;
    render();
  },
  setFilter(filter) {
    state.filter = filter;
    render();
  },
  setPhase(phase) {
    state.phaseFilter = phase;
    render();
  },

  // ── Crear tareas ──
  toggleAddModal,

  /**
   * Leo los valores del formulario modal y llamo a addTask().
   * Esto me permite mantener el formulario "sin framework" — leo del DOM.
   */
  submitNewTask() {
    const name       = document.getElementById("addTaskName")?.value || "";
    const desc       = document.getElementById("addTaskDesc")?.value || "";
    const difficulty = document.getElementById("addTaskDifficulty")?.value || "";
    const type       = document.getElementById("addTaskType")?.value || "main";
    const phase      = document.getElementById("addTaskPhase")?.value || "pre";

    addTask({ name, desc, difficulty, type, phase });
  },

  /**
   * Manejo la selección de dificultad en el formulario.
   * Marco el botón seleccionado como "active" y guardo el valor en el hidden input.
   */
  selectDifficulty(key) {
    // Actualizo el hidden input
    const hidden = document.getElementById("addTaskDifficulty");
    if (hidden) hidden.value = key;

    // Marco el botón como activo (quito active de todos, agrego al seleccionado)
    const grid = document.getElementById("diffGrid");
    if (grid) {
      grid.querySelectorAll(".diff-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.diff === key);
      });
    }
  },

  /**
   * Manejo la selección de tipo/fase en el formulario.
   * Es genérico: funciona tanto para "type" como para "phase".
   *
   * @param {string} field — "type" o "phase"
   * @param {string} value — El valor seleccionado
   */
  selectOption(field, value) {
    // Actualizo el hidden input correspondiente
    const hiddenId = field === "type" ? "addTaskType" : "addTaskPhase";
    const hidden = document.getElementById(hiddenId);
    if (hidden) hidden.value = value;

    // Marco el botón como activo
    const containerId = field === "type" ? "typeOptions" : "phaseOptions";
    const container = document.getElementById(containerId);
    if (container) {
      container.querySelectorAll(".opt-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.val === value);
      });
    }
  },

  /**
   * Cierro el modal si el click fue directamente sobre el overlay
   * (no sobre la tarjeta del modal).
   */
  handleModalOverlayClick(event) {
    if (event.target.classList.contains("modal-overlay")) {
      toggleAddModal();
    }
  },

  // ── Eliminar tareas ──
  requestDelete,
  confirmDelete,
  cancelDelete,
};

// ─────────────────────────────────────────────────────────────────────────────
// PASO 3: Espero a que Firebase SDK cargue y arranco
// ─────────────────────────────────────────────────────────────────────────────

function waitForFirebase(callback, retries) {
  if (typeof firebase !== "undefined" && firebase.initializeApp) {
    callback();
  } else if (retries > 0) {
    setTimeout(() => waitForFirebase(callback, retries - 1), 200);
  } else {
    document.getElementById("app").innerHTML = `
      <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;
                  font-family:sans-serif;color:#ff5252;padding:40px;text-align:center">
        <div>
          <h2 style="margin-bottom:12px">Error: No se pudo cargar Firebase</h2>
          <p style="color:#999">
            Asegúrate de tener conexión a internet y recarga la página.<br>
            Este archivo necesita estar en un servidor (GitHub Pages), no abrirlo como archivo local.
          </p>
        </div>
      </div>
    `;
  }
}

// ── Arranco la aplicación ──
waitForFirebase(() => {
  initFirebase(FIREBASE_CONFIG);
}, 25);
