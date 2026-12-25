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
