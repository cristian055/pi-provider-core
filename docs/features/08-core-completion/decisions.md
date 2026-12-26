# Decisions — 08-core-completion

```text
open-questions@1
Unit: 08-core-completion
Open questions: 0
Pending: none
Route back: none
Continuation: none
Decision: none
```

## Ledger entries

- **D1** — 2026-12-25 · Q · owner — ¿Número de carpeta para el unit
  (`--from-issue 2`) tras los units 03/04 en fixes y 07 en features? —
  **"Decide for me"**: `08-core-completion` bajo `docs/features/`. Razón: los
  issues #14/#15 se registraron como fixes y #7 como feature 07 — el issue #2
  es un enhancement multi-frente (nuevos módulos, no un fix puntual), y el
  Features sigue la convención espejo de 07; el Next free # era 08. Sin
  desacuerdo en ningún doc; sin peso de contrato (numeración administrativa).
- **D2** — 2026-12-25 · Q · design — ¿Se inventa algún criterio de aceptación
  más allá del Criterio de cierre del issue? — **No**: AC1-AC4 son los cuatro
  criterios del issue (uno a uno), AC5 es el gate de repo obligatorio
  (`bun run check` + changeset, regla de AGENTS.md). Preguntas: none.
- **D3** — 2026-12-26 · Q · owner — El issue #2 quedó ampliado por comentarios
  del owner (2026-12-24): el criterio de cierre 3 pasa a **sin marca de ningún
  vendor** (`qdiv0|QDivZero|nan|NaN` con checklist B nombrado) y la Carencia 2
  de un adapter único a un framework de menú paramétrico
  (`core/menu-command.ts` + `pi/menu-command.ts`). El unit doc se abrió del
  cuerpo del issue, no de los comentarios, así que AC2/AC3 y su `ac-hash`
  quedaron por detrás del acuerdo. ¿Reparación de plan del unit 08, o unit de
  seguimiento? — **Reparación de plan**: se enmiendan AC2 y AC3 a la amplitud
  acordada, se re-sella el `ac-hash` y se añaden las fases de implementación
  (sweep `nan`/`NaN` + framework de menú) antes del cierre; el PR sigue
  llevando `Closes #2`. Razón: es el mismo issue y el mismo acuerdo del owner,
  no dos unidades.
- **D4** — 2026-12-26 · plan — ¿Qué es un "seam documentado" en el sweep de
  `nan`/`NaN` tras la ampliación? — **El mismo que el del sweep `qdiv0`**: el
  nombre del módulo de schema de config (`qdiv0-config.ts`, decisión del owner
  del plan), `profile.ts` y `index.ts` como doc, los ejemplos de perfil en
  comentarios (`nan-provider.json` como ejemplo de `settingsFile`), URLs de
  procedencia (`https://nan.builders/…`) que citan la medición de una
  constante, y los textos de un comando cuyo nombre ES el del provider
  (`/nan-debug`, `/nan-usage` — el nombre del comando lo declara el provider,
  no el core). Fuera de eso, toda marca `nan`/`NaN` en `src/core` es
  defecto: los textos y defaults salen de `activeProfile()`.
