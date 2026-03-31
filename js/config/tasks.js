// ═══════════════════════════════════════════════════════════════════════════════
// tasks.js — Catálogo completo de misiones del proyecto SUSVI
// ─────────────────────────────────────────────────────────────────────────────
// Organizo las misiones en tres categorías:
//   - main: Misiones principales (críticas para el entregable)
//   - side: Misiones complementarias (mejoran la calidad)
//   - boss: Entregables finales (demo, pitch, documentación)
//
// SISTEMA DE DIFICULTAD:
// Cada tarea ahora tiene un campo "difficulty" que determina automáticamente
// los puntos XP que otorga. Cuando un jugador crea una nueva tarea, solo elige
// la dificultad y los puntos se calculan solos via DIFFICULTY_SCALE.
//
// Las tareas legacy que tienen "points" directo siguen funcionando —
// getTaskPoints() en computed.js maneja ambos formatos.
//
// Agrego también "createdBy" para saber quién creó cada tarea (null = inicial).
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Escala de puntos por nivel de dificultad.
 * Si quiero ajustar la economía del juego, solo toco estos valores.
 */
export const DIFFICULTY_SCALE = {
  trivial: 10,   // Tareas de 5-15 min (config, copiar archivos)
  easy:    20,    // Tareas de 30 min - 1 hora (wireframes, docs simples)
  medium:  35,    // Tareas de 1-3 horas (implementar módulo, integrar API)
  hard:    50,    // Tareas de 3-6 horas (algoritmos, pipelines complejos)
  epic:    75,    // Tareas de 6+ horas (entregables finales, demo en vivo)
};

/**
 * Etiquetas legibles para mostrar en el badge de dificultad.
 */
export const DIFFICULTY_LABELS = {
  trivial: "TRIVIAL",
  easy:    "FÁCIL",
  medium:  "MEDIA",
  hard:    "DIFÍCIL",
  epic:    "ÉPICA",
};

/**
 * Emojis por dificultad — los muestro en las tarjetas.
 */
export const DIFFICULTY_EMOJI = {
  trivial: "🟢",
  easy:    "🔵",
  medium:  "🟡",
  hard:    "🟠",
  epic:    "🔴",
};

export const INITIAL_TASKS = [

  // ─────────────────────────────────────────────────────────────────────────
  // PRE-HACKATHON — Preparación antes del evento
  // ─────────────────────────────────────────────────────────────────────────

  {
    id: "t01", name: "Configurar repositorio y estructura del proyecto",
    desc: "Crear repo en GitHub, estructura de carpetas, README, .gitignore, dependencias base (React, FastAPI, etc.)",
    difficulty: "trivial", type: "main", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t02", name: "Diseñar dataset mock completo",
    desc: "Generar datos simulados para 20 manzanas: POIs, red vial, incidencia delictiva, luminarias existentes. Formato GeoJSON.",
    difficulty: "medium", type: "main", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t03", name: "Implementar pipeline de ingesta (M1)",
    desc: "Módulo ETL en Python/GeoPandas que cargue el dataset mock y lo transforme al formato interno.",
    difficulty: "easy", type: "main", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t04", name: "Implementar rutas con NetworkX/OSMnx",
    desc: "Algoritmo de trazado de senderos sobre grafo vial. Ponderación multi-criterio: distancia, riesgo, ancho de banqueta.",
    difficulty: "hard", type: "main", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t05", name: "Implementar cálculo NOM-013-ENER",
    desc: "Fórmula luminotécnica completa: d = (Φ×CU×FM)/(Emin×A). Calcular cantidad, tipo, potencia, espaciamiento y costo.",
    difficulty: "hard", type: "main", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t06", name: "Configurar IBM Watsonx (Granite 13B)",
    desc: "Crear proyecto en Watsonx, configurar credenciales, probar primer prompt de diagnóstico con datos mock.",
    difficulty: "easy", type: "main", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t07", name: "Diseñar prompts del Agente de Diagnóstico",
    desc: "System prompt + few-shot examples para el agente que recibe GeoJSON y genera reporte con índices.",
    difficulty: "easy", type: "side", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t08", name: "Diseñar prompts del Agente Generativo",
    desc: "System prompt para generar 3 escenarios (costo, seguridad, equilibrado) con formato JSON parseable.",
    difficulty: "easy", type: "side", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t09", name: "Setup base del frontend React",
    desc: "Crear app React con Tailwind, routing, layout principal del dashboard, componentes base.",
    difficulty: "trivial", type: "main", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t10", name: "Integrar mapa con Leaflet.js",
    desc: "Componente de mapa interactivo con capas toggleables para senderos y luminarias. Conectar con datos mock.",
    difficulty: "medium", type: "main", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t11", name: "Diseñar wireframes del dashboard",
    desc: "Mockups de la interfaz: mapa principal, panel de métricas, selector de escenarios, exportación PDF.",
    difficulty: "trivial", type: "side", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t12", name: "Investigar y documentar APIs de datos reales",
    desc: "Documentar endpoints de DENUE, SNSP, Overpass API, GTFS. Scripts de descarga para producción.",
    difficulty: "trivial", type: "side", phase: "pre",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },

  // ─────────────────────────────────────────────────────────────────────────
  // HACKATHON — Tareas durante el evento presencial
  // ─────────────────────────────────────────────────────────────────────────

  {
    id: "t13", name: "Conectar Watsonx al pipeline completo",
    desc: "Integrar M2 (diagnóstico) con M1 (ingesta) y M3 (generación). Flujo end-to-end funcional.",
    difficulty: "hard", type: "main", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t14", name: "Generar 3 escenarios con Watsonx",
    desc: "Generación de escenarios: optimizado por costo, por seguridad y equilibrado. Validar coherencia.",
    difficulty: "hard", type: "main", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t15", name: "Panel de métricas del dashboard",
    desc: "Cobertura lumínica (%), número de luminarias, consumo kWh/año, costo MXN. Actualizable por escenario.",
    difficulty: "easy", type: "main", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t16", name: "Selector de escenarios en UI",
    desc: "UI para alternar entre los 3 escenarios. Actualizar mapa y métricas al cambiar escenario.",
    difficulty: "easy", type: "main", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t17", name: "Exportación PDF del plan",
    desc: "Generar reporte PDF con plano, métricas, fundamento normativo y escenario seleccionado.",
    difficulty: "medium", type: "main", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t18", name: "Motor de resolución de conflictos",
    desc: "Lógica de trade-offs: si un sendero pasa por zona de alto riesgo, proponer alternativa con IA.",
    difficulty: "medium", type: "main", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t19", name: "Módulo ciudadano (interfaz mock)",
    desc: "UI de captura: seleccionar punto en mapa, clasificar problema (luminaria apagada, tramo inseguro).",
    difficulty: "trivial", type: "side", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t20", name: "Heatmap de percepción ciudadana",
    desc: "Visualización de reportes ciudadanos como capa de calor sobre el mapa. Datos simulados.",
    difficulty: "trivial", type: "side", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t21", name: "Deploy en IBM Cloud Functions",
    desc: "Desplegar backend serverless. Configurar endpoints REST. Verificar conectividad.",
    difficulty: "easy", type: "main", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t22", name: "Testing end-to-end del flujo completo",
    desc: "Probar flujo completo: ingesta → diagnóstico → generación → visualización → exportación.",
    difficulty: "easy", type: "main", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t23", name: "Pulir UI/UX del dashboard",
    desc: "Animaciones, transiciones, responsive, accesibilidad. Profesional para la demo.",
    difficulty: "trivial", type: "side", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t24", name: "Documentación técnica (diagramas UML)",
    desc: "Diagramas de componentes, secuencia y despliegue. README completo.",
    difficulty: "trivial", type: "side", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },

  // ─────────────────────────────────────────────────────────────────────────
  // BOSS FIGHTS — Entregables finales de alto impacto
  // ─────────────────────────────────────────────────────────────────────────

  {
    id: "t25", name: "🏆 DEMO FINAL",
    desc: "Demostración en vivo del sistema. Flujo: coordenadas → diagnóstico → 3 escenarios → métricas → PDF.",
    difficulty: "epic", type: "boss", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t26", name: "🎤 PITCH DE PRESENTACIÓN",
    desc: "Presentación de 5 min: problema, solución, demo, impacto, escalabilidad. Ensayado y cronometrado.",
    difficulty: "epic", type: "boss", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
  {
    id: "t27", name: "📋 ENTREGA FINAL DE DOCUMENTACIÓN",
    desc: "Documento Fase 2/3, código en GitHub, notebook de Watsonx, video demo.",
    difficulty: "hard", type: "boss", phase: "hack",
    status: "available", assignee: null, completedAt: null, createdBy: null,
  },
];
