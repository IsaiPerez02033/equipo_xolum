# Arquitectura — SUSVI Quest Board

## Diagrama de flujo de datos

```
┌─────────────────────────────────────────────────────────────┐
│                    FIREBASE REALTIME DB                       │
│                  susvi-quest/tasks/{id}                       │
└──────────────────────┬──────────────────────────────────────┘
                       │  on("value") ← escucha en tiempo real
                       ▼
              ┌────────────────────┐
              │   firebase.js      │ ← Conexión, listeners, escritura
              │   (módulo)         │
              └───────┬────────────┘
                      │ actualiza state.tasks
                      ▼
              ┌────────────────────┐
              │   state.js         │ ← Objeto global reactivo
              │   (estado central) │    screen, tasks, filters, user...
              └───────┬────────────┘
                      │ leído por
          ┌───────────┼───────────────┐
          ▼           ▼               ▼
   ┌────────────┐ ┌──────────┐ ┌──────────────┐
   │ computed.js│ │ render.js│ │ actions.js   │
   │ (derivados)│ │ (UI)     │ │ (lógica)     │
   └────────────┘ └──────────┘ └──────────────┘
   leaderboard()   genera HTML    claimTask()
   getStats()      inyecta DOM    completeTask()
   getFiltered()                  releaseTask()
          │                            │
          └────────► render() ◄────────┘
                       │
                       ▼
              ┌────────────────────┐
              │   #app (DOM)       │ ← innerHTML reemplazado
              └────────────────────┘
```

## Flujo de una acción típica

Ejemplo: el usuario clickea "⚡ TOMAR MISIÓN" en una tarjeta.

1. **onclick** → llama `window._actions.claimTask("t04")`
2. **actions.js** → valida precondiciones → llama `updateTask("t04", { status: "in_progress", assignee: "isai" })`
3. **firebase.js** → escribe en Firebase vía `tasksRef.child("t04").update(...)`
4. **Firebase** → propaga el cambio a TODOS los clientes conectados
5. **firebase.js** → el listener `on("value")` recibe el nuevo snapshot
6. **firebase.js** → compara old vs new → detecta que "isai" tomó "t04"
7. **firebase.js** → actualiza `state.tasks` → llama `render()`
8. **render.js** → lee state → genera HTML → inyecta en #app
9. **Otros clientes** → reciben el mismo evento → ven la notificación "⚡ Isai Aram tomó: Implementar rutas..."

## Módulos y responsabilidades

| Módulo             | Responsabilidad                                              |
|--------------------|--------------------------------------------------------------|
| `firebase.config`  | Credenciales del proyecto Firebase                           |
| `team.js`          | Datos estáticos del equipo (id, nombre, emoji, rol)          |
| `tasks.js`         | Catálogo inicial de 27 misiones con puntos y fases           |
| `state.js`         | Estado global mutable (single source of truth)               |
| `firebase.js`      | Init, listeners, escritura, detección de cambios remotos     |
| `actions.js`       | Lógica de negocio: claim, complete, release, logout          |
| `computed.js`      | Datos derivados: leaderboard, stats, filtrado                |
| `notifications.js` | Sistema de toasts temporales (4s de vida)                    |
| `confetti.js`      | Efecto visual de celebración                                 |
| `render.js`        | Motor de templates HTML (config, select, dashboard)          |
| `app.js`           | Orquestador: conecta módulos, expone a window, arranca boot  |
