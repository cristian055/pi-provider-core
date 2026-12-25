---
type: feature
issue: 2
---

El core incorpora el comando de settings (`src/core/settings-command.ts`), exportado por el namespace `./pi` como `registerSettingsCommand`: vista y toggles de las features de plataforma (búsqueda web, base vectorial, modo paranoid) y del modo de admisión, persistidos con lectura-modificación-escritura en el config del perfil (`pi-<id>-config.json`, `configFileName()`) y con protección ante un fichero no parseable. El nombre del comando (`<id>-settings`), el fichero y las familias de entorno que marcan los overrides salen del perfil activo.
