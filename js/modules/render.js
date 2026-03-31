// ═══════════════════════════════════════════════════════════════════════════════
// render.js — Motor de renderizado (genera todo el HTML del tablero)
// ─────────────────────────────────────────────────────────────────────────────
// Contiene los templates de las 3 pantallas: Config, Select, Dashboard.
// Uso template literals para generar HTML e inyectar en #app.
//
// CAMBIOS RESPECTO A LA VERSIÓN ANTERIOR:
//   - Agrego badge de dificultad en cada tarjeta (emoji + color)
//   - Agrego botón "➕ Nueva Misión" en la filter bar
//   - Agrego modal/formulario para crear tareas con selector de dificultad
//   - Agrego botón "🗑️" en tarjetas eliminables
//   - Agrego flujo de confirmación de eliminación inline
//   - Los puntos XP ahora se calculan via getTaskPoints() (no hardcodeados)
// ═══════════════════════════════════════════════════════════════════════════════

import state from "./state.js";
import { TEAM } from "../config/team.js";
import { DIFFICULTY_SCALE, DIFFICULTY_LABELS, DIFFICULTY_EMOJI } from "../config/tasks.js";
import { getLeaderboard, getStats, getFilteredTasks, getTaskPoints } from "./computed.js";
import { spawnConfetti } from "./confetti.js";

/**
 * Función principal de renderizado. Lee el estado global y genera
 * todo el HTML de la aplicación según la pantalla activa.
 */
export function render() {
  const app = document.getElementById("app");

  // ═══════════════════════════════════════════════════════════════════════
  // PANTALLA 1: CONFIGURACIÓN DE FIREBASE
  // ═══════════════════════════════════════════════════════════════════════
  if (state.screen === "config") {
    const savedConfig = localStorage.getItem("susvi-firebase-config");
    app.innerHTML = renderConfigScreen(savedConfig);
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // PANTALLA 2: SELECCIÓN DE PERSONAJE
  // ═══════════════════════════════════════════════════════════════════════
  if (state.screen === "select") {
    app.innerHTML = renderSelectScreen();
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════
  // PANTALLA 3: DASHBOARD PRINCIPAL
  // ═══════════════════════════════════════════════════════════════════════
  const stats = getStats();
  const leaderboard = getLeaderboard();
  const myXP = leaderboard.find((l) => l.id === state.currentUser.id)?.xp || 0;
  const tasks = getFilteredTasks();

  app.innerHTML = renderDashboard(stats, leaderboard, myXP, tasks);

  // Si hay celebración activa, disparo el confeti después del render
  if (state.celebration) {
    setTimeout(spawnConfetti, 100);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TEMPLATE: CONFIG SCREEN
// ─────────────────────────────────────────────────────────────────────────────

function renderConfigScreen(savedConfig) {
  return `
    <div class="config-screen">
      <div class="config-box">
        <h1>SUSVI</h1>
        <div class="subtitle">QUEST BOARD</div>
        <div class="divider"></div>
        <p>Para que el tablero funcione en tiempo real entre todos los integrantes, necesitas conectar un proyecto de Firebase.</p>
        <p><strong style="color:#fff">Instrucciones rápidas (5 min):</strong></p>
        <p>
          1. Ve a <a href="https://console.firebase.google.com" target="_blank" style="color:var(--cyan)">console.firebase.google.com</a><br>
          2. Crea un proyecto nuevo (o usa uno existente)<br>
          3. Ve a <strong style="color:#fff">Build → Realtime Database → Create Database</strong><br>
          4. Selecciona la región y elige <strong style="color:#fff">"Start in test mode"</strong><br>
          5. Ve a ⚙️ <strong style="color:#fff">Project Settings → General</strong>, baja hasta "Your apps"<br>
          6. Click en <strong style="color:#fff">&lt;/&gt;</strong> (Web) → registra un nombre → copia el objeto <code style="color:var(--amber)">firebaseConfig</code><br>
          7. Pega el JSON aquí abajo
        </p>
        ${state.configError ? `<div class="config-error">❌ ${state.configError}</div>` : ""}
        <label>FIREBASE CONFIG (pega el código tal cual)</label>
        <textarea id="configInput" placeholder='Pega aquí el bloque de código de Firebase...'>${savedConfig || ""}</textarea>
        <button class="btn-primary" onclick="handleConnect()">⚡ CONECTAR Y ENTRAR</button>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────────────────────
// TEMPLATE: SELECT SCREEN
// ─────────────────────────────────────────────────────────────────────────────

function renderSelectScreen() {
  const characterCards = TEAM.map(
    (m, i) => `
    <div class="char-card fade-up fade-up-${i + 1}" onclick="window._actions.selectUser(window._team[${i}])">
      <div class="char-emoji">${m.emoji}</div>
      <div class="char-name">${m.name}</div>
      <div class="char-title">${m.title}</div>
    </div>
  `
  ).join("");

  return `
    <div class="select-screen">
      <div class="select-container">
        <div class="select-logo">☰</div>
        <h1 class="select-title">SUSVI</h1>
        <div class="select-sub">QUEST BOARD</div>
        <div class="select-tag">Senderos Urbanos Seguros, Verdes e Inteligentes</div>
        <div class="select-divider"></div>
        <div class="select-prompt">SELECCIONA TU PERSONAJE</div>
        <div class="char-grid">${characterCards}</div>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────────────────────
// TEMPLATE: DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────

function renderDashboard(stats, leaderboard, myXP, tasks) {
  const rankIcons = ["🥇", "🥈", "🥉"];

  return `
    <div class="app">

      <!-- ═══ Notificaciones flotantes ═══ -->
      <div class="notif-stack">
        ${state.notifications.map((n) => `
          <div class="notif ${n.type} ${n.removing ? "out" : ""}">${n.msg}</div>
        `).join("")}
      </div>

      <!-- ═══ Overlay de celebración ═══ -->
      ${state.celebration ? `
        <div class="celeb-overlay" onclick="this.remove()">
          <div class="celeb-card">
            <div class="celeb-icon">🏆</div>
            <div class="celeb-title">MISIÓN COMPLETADA</div>
            <div class="celeb-task">${state.celebration.name}</div>
            <div class="celeb-xp">+${state.celebration._points} XP</div>
          </div>
        </div>
        <div id="confetti" class="confetti-container"></div>
      ` : ""}

      <!-- ═══ Modal para agregar nueva tarea ═══ -->
      ${state.showAddModal ? renderAddModal() : ""}

      <!-- ═══ Header ═══ -->
      <header class="header">
        <div class="header-left">
          <span class="header-glyph">☰</span>
          <div>
            <div class="header-title">SUSVI <span>QUEST BOARD</span></div>
          </div>
        </div>
        <div class="header-right">
          <span class="live-dot"></span><span class="live-label">LIVE</span>
          <button class="btn-icon" onclick="window._actions.resetAllTasks()" title="Resetear misiones">⟳</button>
          <div class="user-badge">
            <span>${state.currentUser.emoji}</span>
            <strong>${state.currentUser.name}</strong>
            <span class="user-xp">${myXP} XP</span>
          </div>
          <button class="btn-logout" onclick="window._actions.logout()">✕</button>
        </div>
      </header>

      <!-- ═══ Stats ═══ -->
      <div class="stats-bar">
        <div class="stat-card">
          <div class="stat-num">${stats.progress}%</div>
          <div class="stat-label">PROGRESO</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${stats.progress}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-num" style="color:var(--green)">${stats.available}</div>
          <div class="stat-label">DISPONIBLES</div>
        </div>
        <div class="stat-card">
          <div class="stat-num" style="color:var(--orange)">${stats.in_progress}</div>
          <div class="stat-label">EN PROGRESO</div>
        </div>
        <div class="stat-card">
          <div class="stat-num" style="color:var(--cyan)">${stats.completed}</div>
          <div class="stat-label">COMPLETADAS</div>
        </div>
        <div class="stat-card">
          <div class="stat-num" style="color:var(--amber)">${stats.earnedPts}</div>
          <div class="stat-label">XP TOTAL</div>
        </div>
      </div>

      <!-- ═══ Filtros + botón Nueva Misión ═══ -->
      <div class="filter-bar">
        <div class="filter-group">
          <button class="fbtn ${state.viewMode === "board" ? "active" : ""}" onclick="window._actions.setView('board')">🗺️ Misiones</button>
          <button class="fbtn ${state.viewMode === "leaderboard" ? "active" : ""}" onclick="window._actions.setView('leaderboard')">🏆 Ranking</button>
        </div>
        ${state.viewMode === "board" ? `
          <div class="filter-group">
            ${[["all","Todas"],["available","Disponibles"],["in_progress","En progreso"],["completed","Completadas"]]
              .map(([k,l]) => `<button class="fbtn ${state.filter===k?"active":""}" onclick="window._actions.setFilter('${k}')">${l}</button>`)
              .join("")}
          </div>
          <div class="filter-group">
            ${[["all","Ambas fases"],["pre","Pre-Hack"],["hack","Hackathon"]]
              .map(([k,l]) => `<button class="fbtn ${state.phaseFilter===k?"active":""}" onclick="window._actions.setPhase('${k}')">${l}</button>`)
              .join("")}
          </div>
          <div class="filter-group" style="margin-left:auto">
            <button class="fbtn btn-add-task" onclick="window._actions.toggleAddModal()">➕ Nueva Misión</button>
          </div>
        ` : ""}
      </div>

      <!-- ═══ Contenido ═══ -->
      ${state.viewMode === "leaderboard"
        ? renderLeaderboardView(leaderboard, rankIcons)
        : renderBoardView(tasks)}

      <footer class="footer">
        XOLUM © 2026 · SUSVI Quest Board · Talent Land 2026 · Firebase Realtime ⚡
      </footer>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────────────────────
// TEMPLATE: MODAL PARA AGREGAR NUEVA TAREA
// ─────────────────────────────────────────────────────────────────────────────

function renderAddModal() {
  // Genero los botones de dificultad dinámicamente desde la config
  const difficultyButtons = Object.keys(DIFFICULTY_SCALE).map((key) => `
    <button type="button" class="diff-btn diff-${key}" data-diff="${key}"
            onclick="window._actions.selectDifficulty('${key}')">
      <span class="diff-emoji">${DIFFICULTY_EMOJI[key]}</span>
      <span class="diff-name">${DIFFICULTY_LABELS[key]}</span>
      <span class="diff-pts">${DIFFICULTY_SCALE[key]} XP</span>
    </button>
  `).join("");

  return `
    <div class="modal-overlay" onclick="window._actions.handleModalOverlayClick(event)">
      <div class="modal-card" onclick="event.stopPropagation()">
        <div class="modal-header">
          <h2 class="modal-title">➕ NUEVA MISIÓN</h2>
          <button class="modal-close" onclick="window._actions.toggleAddModal()">✕</button>
        </div>

        <!-- Nombre -->
        <label class="modal-label">NOMBRE DE LA MISIÓN</label>
        <input type="text" id="addTaskName" class="modal-input" placeholder="Ej: Implementar autenticación OAuth"
               maxlength="120" />

        <!-- Descripción -->
        <label class="modal-label">DESCRIPCIÓN</label>
        <textarea id="addTaskDesc" class="modal-textarea" placeholder="Describe qué hay que hacer..."
                  rows="3"></textarea>

        <!-- Dificultad -->
        <label class="modal-label">DIFICULTAD</label>
        <div class="diff-grid" id="diffGrid">
          ${difficultyButtons}
        </div>
        <input type="hidden" id="addTaskDifficulty" value="" />

        <!-- Tipo de misión -->
        <label class="modal-label">TIPO</label>
        <div class="modal-options" id="typeOptions">
          <button type="button" class="opt-btn opt-main active" data-val="main"
                  onclick="window._actions.selectOption('type','main')">⚔️ Main Quest</button>
          <button type="button" class="opt-btn opt-side" data-val="side"
                  onclick="window._actions.selectOption('type','side')">🗡️ Side Quest</button>
          <button type="button" class="opt-btn opt-boss" data-val="boss"
                  onclick="window._actions.selectOption('type','boss')">🐉 Boss Fight</button>
        </div>
        <input type="hidden" id="addTaskType" value="main" />

        <!-- Fase -->
        <label class="modal-label">FASE</label>
        <div class="modal-options" id="phaseOptions">
          <button type="button" class="opt-btn opt-pre active" data-val="pre"
                  onclick="window._actions.selectOption('phase','pre')">PRE-HACK</button>
          <button type="button" class="opt-btn opt-hack" data-val="hack"
                  onclick="window._actions.selectOption('phase','hack')">HACKATHON</button>
        </div>
        <input type="hidden" id="addTaskPhase" value="pre" />

        <!-- Botón de crear -->
        <button class="btn-create-task" onclick="window._actions.submitNewTask()">
          ⚡ CREAR MISIÓN
        </button>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────────────────────
// TEMPLATE: LEADERBOARD VIEW
// ─────────────────────────────────────────────────────────────────────────────

function renderLeaderboardView(leaderboard, rankIcons) {
  return `
    <div class="lb-container">
      ${leaderboard.map((m, i) => `
        <div class="lb-card ${i === 0 && m.xp > 0 ? "first" : ""} fade-up fade-up-${i + 1}">
          <div class="lb-rank">${rankIcons[i] || "#" + (i + 1)}</div>
          <div class="lb-emoji">${m.emoji}</div>
          <div class="lb-info">
            <div class="lb-name">
              ${m.name}
              ${i === 0 && m.xp > 0 ? '<span class="mvp-badge">MVP</span>' : ""}
            </div>
            <div class="lb-title">${m.title}</div>
            <div class="lb-stats">
              <span>✅ ${m.completed} completadas</span>
              <span style="color:var(--orange)">⏳ ${m.active} activas</span>
            </div>
          </div>
          <div class="lb-xp">${m.xp} <small>XP</small></div>
        </div>
      `).join("")}
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────────────────────
// TEMPLATE: BOARD VIEW (MISIONES)
// ─────────────────────────────────────────────────────────────────────────────

function renderBoardView(tasks) {
  if (tasks.length === 0) {
    return `
      <div class="task-grid">
        <div class="empty">
          <div class="empty-icon">🔍</div>
          <div>No hay misiones con estos filtros</div>
        </div>
      </div>
    `;
  }

  const cards = tasks.map((task) => {
    const assignee = TEAM.find((m) => m.id === task.assignee);
    const isOwn = state.currentUser && task.assignee === state.currentUser.id;
    const isDone = task.status === "completed";
    const pts = getTaskPoints(task);

    // Determino la dificultad visual (fallback para tareas legacy)
    const diff = task.difficulty || "medium";
    const diffLabel = DIFFICULTY_LABELS[diff] || diff.toUpperCase();
    const diffEmoji = DIFFICULTY_EMOJI[diff] || "⚪";

    // ── ¿Puedo eliminar esta tarea? ──
    // Sí si: está available, o la creé yo y está available/in_progress por mí
    const canDelete =
      (task.status === "available") ||
      (task.status === "in_progress" && isOwn);

    // ── ¿Está pendiente de confirmación de eliminación? ──
    const isPendingDelete = state.confirmDelete === task.id;

    // ── Botones de acción ──
    let actionsHTML = "";

    if (isPendingDelete) {
      // Muestro botones de confirmar/cancelar eliminación
      actionsHTML = `
        <div class="delete-confirm">
          <span class="delete-confirm-msg">¿Eliminar esta misión?</span>
          <button class="btn-confirm-delete" onclick="window._actions.confirmDelete()">🗑️ Sí, eliminar</button>
          <button class="btn-cancel-delete" onclick="window._actions.cancelDelete()">✕ Cancelar</button>
        </div>
      `;
    } else if (task.status === "available") {
      actionsHTML = `
        <button class="btn-claim" onclick="window._actions.claimTask('${task.id}')">⚡ TOMAR MISIÓN</button>
        ${canDelete ? `<button class="btn-delete" onclick="window._actions.requestDelete('${task.id}')" title="Eliminar misión">🗑️</button>` : ""}
      `;
    } else if (task.status === "in_progress" && isOwn) {
      actionsHTML = `
        <button class="btn-complete" onclick="window._actions.completeTask('${task.id}')">✅ COMPLETAR</button>
        <button class="btn-release" onclick="window._actions.releaseTask('${task.id}')">↩ Liberar</button>
        ${canDelete ? `<button class="btn-delete" onclick="window._actions.requestDelete('${task.id}')" title="Eliminar misión">🗑️</button>` : ""}
      `;
    } else if (task.status === "in_progress" && !isOwn) {
      actionsHTML = `<span class="locked-msg">🔒 Bloqueada por ${assignee?.name || "?"}</span>`;
    }

    // ── Status text ──
    const statusText =
      task.status === "available" ? "DISPONIBLE"
      : task.status === "in_progress" ? `⏳ ${assignee?.name || "?"}`
      : "✅ COMPLETADA";
    const statusClass = task.status === "completed" ? "done" : task.status;

    // ── Type label ──
    const typeLabel =
      task.type === "main" ? "⚔️ MAIN QUEST"
      : task.type === "side" ? "🗡️ SIDE QUEST"
      : "🐉 BOSS FIGHT";

    // ── Indicador de quién creó la tarea (solo para tareas de jugadores) ──
    const creator = task.createdBy ? TEAM.find((m) => m.id === task.createdBy) : null;
    const createdByHTML = creator
      ? `<span class="created-by" title="Creada por ${creator.name}">${creator.emoji}</span>`
      : "";

    return `
      <div class="task-card ${task.type} ${isDone ? "completed" : ""} ${isPendingDelete ? "pending-delete" : ""}">
        <div class="task-top">
          <span class="type-badge ${task.type}">${typeLabel}</span>
          <div class="task-top-right">
            <span class="diff-badge diff-${diff}" title="${diffLabel} — ${pts} XP">${diffEmoji} ${diffLabel}</span>
            <span class="phase-badge ${task.phase}">${task.phase === "pre" ? "PRE" : "HACK"}</span>
          </div>
        </div>
        <div class="task-name">${task.name} ${createdByHTML}</div>
        <div class="task-desc">${task.desc}</div>
        <div class="task-bottom">
          <span class="task-xp">+${pts} XP</span>
          <span class="status-badge ${statusClass}">${statusText}</span>
        </div>
        <div class="task-actions">${actionsHTML}</div>
      </div>
    `;
  }).join("");

  return `<div class="task-grid">${cards}</div>`;
}
