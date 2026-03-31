# ⚡ SUSVI Quest Board — XOLUM

## Descripción

**SUSVI Quest Board** es un tablero de misiones gamificado y en tiempo real para el equipo XOLUM.
Diseñado para coordinar tareas del proyecto **SUSVI** (Senderos Urbanos Seguros, Verdes e Inteligentes)
durante el Talent Land 2026.

Cada integrante selecciona su personaje, toma misiones, las completa y gana XP.
Todo sincronizado en tiempo real con **Firebase Realtime Database**.

## Estructura del Proyecto

```
susvi-quest-board/
├── index.html                  # Punto de entrada — carga estilos y módulos
├── README.md                   # Este archivo
├── css/
│   ├── variables.css           # Tokens de diseño (colores, fuentes, espaciado)
│   ├── base.css                # Reset, tipografía base, scrollbar, utilidades
│   ├── animations.css          # Keyframes y clases de animación
│   ├── config-screen.css       # Pantalla de configuración de Firebase
│   ├── select-screen.css       # Pantalla de selección de personaje
│   ├── header.css              # Barra superior fija (usuario, XP, live dot)
│   ├── stats-bar.css           # Tarjetas de estadísticas globales
│   ├── filter-bar.css          # Barra de filtros (fase, estado, vista)
│   ├── task-cards.css          # Tarjetas de misiones (main, side, boss)
│   ├── leaderboard.css         # Vista de ranking / tabla de posiciones
│   ├── notifications.css       # Notificaciones flotantes + celebración
│   └── responsive.css          # Breakpoints y ajustes móviles
├── js/
│   ├── app.js                  # Punto de entrada JS — orquesta el arranque
│   ├── config/
│   │   ├── firebase.config.js  # Credenciales y setup de Firebase
│   │   ├── team.js             # Datos del equipo (nombre, emoji, rol)
│   │   └── tasks.js            # Catálogo inicial de misiones
│   └── modules/
│       ├── state.js            # Estado global reactivo de la aplicación
│       ├── firebase.js         # Conexión, listeners y escritura en Firebase
│       ├── actions.js          # Lógica de negocio (claim, complete, release)
│       ├── computed.js         # Datos derivados (leaderboard, stats, filtros)
│       ├── notifications.js    # Sistema de notificaciones temporales
│       ├── confetti.js         # Efecto de confeti al completar misión
│       └── render.js           # Motor de renderizado (genera todo el HTML)
└── docs/
    └── ARCHITECTURE.md         # Diagrama y explicación de la arquitectura
```

## Tecnologías

| Tecnología               | Uso                                      |
|--------------------------|------------------------------------------|
| HTML5 / CSS3 / ES6+     | Interfaz sin frameworks pesados          |
| Firebase Realtime DB     | Sincronización en tiempo real            |
| Google Fonts             | Orbitron (display) + Exo 2 (body)        |
| GitHub Pages             | Hosting estático recomendado             |

## Cómo ejecutar

1. Clona el repositorio
2. Abre `index.html` en un servidor local (Live Server, `npx serve`, etc.)
3. La configuración de Firebase ya está embebida — el tablero arranca directo

> **Nota:** No abrir como `file://` — Firebase requiere contexto HTTP.

## Equipo XOLUM

| Personaje | Nombre        | Rol             |
|-----------|---------------|-----------------|
| ⚡        | Isai Aram     | AI Architect    |
| 🔮        | Jennifer      | AI Engineer     |
| 🛡️        | Diego Damián  | AI Developer    |
| 📊        | Irvin Jair    | Data Scientist  |

## Licencia

Proyecto interno del equipo XOLUM para Talent Land 2026.
