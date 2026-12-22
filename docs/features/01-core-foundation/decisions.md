# Decisions — 01-core-foundation

```text
path-protection-records@1
kind | paths | phase | date | authority | justification
justification | **/*.test.*, test/**, tests/** | P1 | 2026-12-22 | execute-phase | Foundational tests are being authored during P1 implementation (contract tests for the new core); the protected-path rule targets drifted edits to existing suites, not the initial authoring of this new repository's tests.
```
