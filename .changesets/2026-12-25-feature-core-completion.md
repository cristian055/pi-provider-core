---
type: feature
issue: 2
---

El core completa la superficie que necesita la migración de un proveedor:

- **Idle-watchdog** (`src/core/idle-watchdog.ts`): parque inter-turno con escalera abort → kick (steer) → report, sidecar de incidentes acotado y suspensión mientras una herramienta está en vuelo. La identidad sale del perfil activo — sidecar `<sidecarPrefix>-watchdog.jsonl`, familia de entorno `<envPrefix>_IDLE_WATCHDOG_MS` con el alias genérico `PI_CORE_IDLE_WATCHDOG_MS`, etiqueta de log y allowlist de proveedor del propio perfil — sin ninguna marca de proveedor en sus textos genéricos.
- **Settings command** (`src/core/settings-command.ts`, exportado por `./pi` como `registerSettingsCommand`): vista y toggles de las features de plataforma (búsqueda web, base vectorial, modo paranoid) y del modo de admisión, persistidos con lectura-modificación-escritura en el config del perfil (`pi-<id>-config.json`, `configFileName()`) y con protección ante un fichero no parseable. El nombre del comando (`<id>-settings`), el fichero y las familias de entorno que marcan los overrides salen del perfil activo.
- **Identidad y textos por perfil**: el id del proveedor del virtual model del router (`routerProviderId()`, antes `ROUTER_PROVIDER_ID`), la precedencia del decider (`deciderProviderPrecedence()`), el pin de `router.decider.provider`, las rutas de spill (`.` + id del perfil), las familias de entorno de los guards y todos los textos/marcas de log se derivan de `activeProfile()`; ninguna marca de proveedor queda en los módulos genéricos.
- **Sincronización con el paquete**: el decider declara su límite de imágenes por modelo desde `inputLimits.images.maxPerRequest` (32 en `public:clef-2`, 4 en `subscription:cloudflare/clef-flash`, medido 2026-12-22), el catálogo documenta `capabilities` y el contrato «live gana sobre snapshot», y el esquema de config acepta cualquier id de proveedor en `router.decider.provider` manteniendo `configFileName()` por perfil.
