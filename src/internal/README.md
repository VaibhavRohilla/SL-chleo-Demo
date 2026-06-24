# `src/internal/` — generator and composition glue

**What belongs here:** Starter-owned wiring that assembles game config into an engine-ready definition. Selected at generation time, not at runtime.

**Open if curious:** `gameDefinition.ts` — composition root that passes slot config, presentation, features, and result source into the engine.

**Normally do not edit:**
- `composeEngineGameDefinition.ts` — classic variant compose wrapper
- `buildConfigRuntime.ts` — reads `build-config.json` for tooling/runtime defaults
- `templateIntent.ts` — combined asset/symbol intent for doctor validation

**Who edits this:** Starter/generator maintainers — not day-to-day game integrators.

**User-editable config lives in:** `src/game/`, `src/presentation/`, and `src/integration/`.
