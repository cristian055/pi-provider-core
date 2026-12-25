# ROADMAP

## Features

| #   | Unit                                                            | Status      | Notes                                                                                                                                                                                            |
| --- | --------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 01  | [01-core-foundation](features/01-core-foundation/SPEC.md)       | done        | Foundation: profile contract, defense chain, catalog seams, parity/ledger skills (c58b5bb6)                                                                                                      |
| 02  | [02-paquete-consumible](features/02-paquete-consumible/SPEC.md) | in-progress | [#13](https://github.com/gtrabanco/pi-provider-core/issues/13) — root import, dist publication, strict typing (folds #3 #4 #5)                                                                   |
| 07  | [07-senales-opcionales](features/07-senales-opcionales/SPEC.md) | in-progress | [#7](https://github.com/gtrabanco/pi-provider-core/issues/7) — gateway signals optional: unmeasured deactivates its classifier, no vendor defaults in the core (ceiling 200k → nan profile data) |

## Fixes

| #   | Unit                                                          | Status                                                              | Notes                                                                                                                                                                                         |
| --- | ------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 03  | [03-dependencias-host](features/03-dependencias-host/SPEC.md) | done · [#18](https://github.com/gtrabanco/pi-provider-core/pull/18) | [#14](https://github.com/gtrabanco/pi-provider-core/issues/14) — host-peer contract, typebox declared, `./pi-roam` server-safe (folds #8 #11)                                                 |
| 04  | [04-registro-catalogo](features/04-registro-catalogo/SPEC.md) | done · [#19](https://github.com/gtrabanco/pi-provider-core/pull/19) | [#15](https://github.com/gtrabanco/pi-provider-core/issues/15) — catalog registration contract: access-only installs satisfy the adapter passthroughs, `fetchedAt` "sin fecha" (folds #9 #10) |
