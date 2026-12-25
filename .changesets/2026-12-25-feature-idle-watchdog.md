---
type: feature
issue: 2
---

El core incorpora el idle-watchdog (`src/core/idle-watchdog.ts`): parque inter-turno con escalera abort → kick (steer) → report, sidecar de incidentes acotado y suspensión mientras una herramienta está en vuelo. La identidad sale del perfil activo — archivo sidecar `<sidecarPrefix>-watchdog.jsonl`, familia de entorno `<envPrefix>_IDLE_WATCHDOG_MS` con el alias genérico `PI_CORE_IDLE_WATCHDOG_MS`, etiqueta de log y allowlist de proveedor del propio perfil — sin ninguna marca de proveedor en sus textos genéricos.
