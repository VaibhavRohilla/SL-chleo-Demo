# `src/integration/` — backend, recovery, and host hooks

**What belongs here:** Seams between your host/RGS and the engine — result sources, recovery persistence, and lifecycle hooks.

**Edit first:** `resultSource.ts` — switch demo vs backend mode (`STARTER_RESULT_SOURCE_MODE`).

**Also edit when needed:**
- `resultSource.backend.ts` — map your RGS DTO to `SpinOutcome`
- `resultSource.demo.ts` — demo entry (re-exports `src/game/DemoResultSource.ts`)
- `recoveryStorage.ts` — client recovery bundle persistence example
- `hooks.ts` — boot/spin/error lifecycle callbacks
- `registerHooks.ts` — hook wiring (rarely edited; hooks live in `hooks.ts`)

**Do not ship for real money:** Demo path (`resultSource.demo.ts` → `DemoResultSource.ts`).

**Avoid unless extending hook plumbing:** `registerHooks.ts` — prefer editing `hooks.ts` only.
