// ═══════════════════════════════════════════════════════════════════════════════
// computed.js — Datos derivados del estado (leaderboard, stats, filtros)
// ─────────────────────────────────────────────────────────────────────────────
// Estas funciones no mutan el estado. Solo leen state.tasks y devuelven
// datos calculados que el render necesita para construir la UI.
//
// IMPORTANTE: Ahora uso getTaskPoints() como fuente única de verdad para los
// puntos de cada tarea. Soporta tanto el formato legacy (points: 30) como el
// nuevo formato basado en dificultad (difficulty: "medium" → 35 XP).
// ═══════════════════════════════════════════════════════════════════════════════

import state from "./state.js";
import { TEAM } from "../config/team.js";
import { DIFFICULTY_SCALE } from "../config/tasks.js";

/**
 * Calculo los puntos XP de una tarea.
 * Soporto dos formatos para retrocompatibilidad:
 *   - Nuevo: task.difficulty → busco en DIFFICULTY_SCALE
 *   - Legacy: task.points → uso el valor directo
 *   - Fallback: 0 si no tiene ninguno de los dos
 *
 * @param {Object} task — Objeto de tarea
 * @returns {number} Puntos XP de la tarea
 */
export function getTaskPoints(task) {
  // Si tiene difficulty, uso la escala (es el sistema nuevo)
  if (task.difficulty && DIFFICULTY_SCALE[task.difficulty] !== undefined) {
    return DIFFICULTY_SCALE[task.difficulty];
  }
  // Si tiene points directo, lo respeto (retrocompatibilidad)
  if (task.points && typeof task.points === "number") {
    return task.points;
  }
  // Fallback por si viene una tarea mal formada
  return 0;
}

/**
 * Calculo el leaderboard: para cada miembro del equipo, sumo su XP
 * usando getTaskPoints(), cuento tareas completadas y activas,
 * y ordeno de mayor a menor XP.
 *
 * @returns {Array} Lista de miembros con campos: xp, completed, active
 */
export function getLeaderboard() {
  return TEAM.map((m) => ({
    ...m,
    // Sumo los puntos usando getTaskPoints() (soporta ambos formatos)
    xp: state.tasks
      .filter((t) => t.status === "completed" && t.assignee === m.id)
      .reduce((sum, t) => sum + getTaskPoints(t), 0),
    // Cuento cuántas misiones ha completado
    completed: state.tasks.filter(
      (t) => t.status === "completed" && t.assignee === m.id
    ).length,
    // Cuento cuántas misiones tiene en progreso ahora mismo
    active: state.tasks.filter(
      (t) => t.status === "in_progress" && t.assignee === m.id
    ).length,
  })).sort((a, b) => b.xp - a.xp); // Ordeno descendente por XP
}

/**
 * Calculo las estadísticas globales del proyecto.
 * El progreso se basa en puntos (no en cantidad de tareas) para reflejar
 * que las tareas más difíciles aportan más al avance real.
 *
 * @returns {Object} { total, available, in_progress, completed, totalPts, earnedPts, progress }
 */
export function getStats() {
  const total = state.tasks.length;
  const available   = state.tasks.filter((t) => t.status === "available").length;
  const in_progress = state.tasks.filter((t) => t.status === "in_progress").length;
  const completed   = state.tasks.filter((t) => t.status === "completed").length;

  // Puntos totales posibles vs puntos ya ganados (usando getTaskPoints)
  const totalPts  = state.tasks.reduce((s, t) => s + getTaskPoints(t), 0);
  const earnedPts = state.tasks
    .filter((t) => t.status === "completed")
    .reduce((s, t) => s + getTaskPoints(t), 0);

  // Porcentaje de progreso basado en puntos
  const progress = totalPts > 0 ? Math.round((earnedPts / totalPts) * 100) : 0;

  return { total, available, in_progress, completed, totalPts, earnedPts, progress };
}

/**
 * Aplico los filtros activos (estado y fase) sobre las tareas.
 *
 * @returns {Array} Tareas que pasan los filtros activos
 */
export function getFilteredTasks() {
  return state.tasks.filter((t) => {
    if (state.filter !== "all" && t.status !== state.filter) return false;
    if (state.phaseFilter !== "all" && t.phase !== state.phaseFilter) return false;
    return true;
  });
}
