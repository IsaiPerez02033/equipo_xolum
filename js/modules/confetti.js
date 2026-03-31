// ═══════════════════════════════════════════════════════════════════════════════
// confetti.js — Efecto visual de confeti al completar una misión
// ─────────────────────────────────────────────────────────────────────────────
// Genero 50 piezas de confeti con posiciones, colores y formas aleatorias.
// Cada pieza usa la animación CSS "confettiDrop" definida en animations.css.
// El contenedor se vacía y re-llena cada vez que se dispara el efecto.
// ═══════════════════════════════════════════════════════════════════════════════

// Paleta de colores del confeti — uso los mismos colores del sistema de diseño
const CONFETTI_COLORS = [
  "#00e5ff", // cyan
  "#ffd740", // amber
  "#b388ff", // purple
  "#ff5252", // red
  "#4caf50", // green
  "#64ffda", // teal
  "#ff9800", // orange
];

// Cantidad de piezas a generar por celebración
const PIECE_COUNT = 50;

/**
 * Genero las piezas de confeti dentro del contenedor #confetti.
 * Llamo a esta función justo después de renderizar el overlay de celebración.
 */
export function spawnConfetti() {
  const container = document.getElementById("confetti");
  if (!container) return;

  // Limpio cualquier confeti previo
  container.innerHTML = "";

  for (let i = 0; i < PIECE_COUNT; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";

    // Posición horizontal aleatoria (0% a 100% del ancho)
    piece.style.left = Math.random() * 100 + "%";

    // Color aleatorio de mi paleta
    piece.style.background =
      CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];

    // Forma aleatoria: 50% círculos, 50% cuadrados
    piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "0";

    // Delay aleatorio para que no caigan todas al mismo tiempo
    piece.style.animationDelay = Math.random() * 0.8 + "s";

    // Duración variable para dar sensación orgánica
    piece.style.animationDuration = 1.2 + Math.random() * 1 + "s";

    container.appendChild(piece);
  }
}
