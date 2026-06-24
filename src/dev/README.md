# `src/dev/` — smoke and dev-only utilities

**What belongs here:** Opt-in development harnesses that must not ship in player builds.

**Entry:** `smokeDevEntry.ts` — loaded when the URL has `?slTest=1` (wired from `src/main.ts`).

**Do not import from production paths:** Smoke code uses `@fnx/sl-engine/testing` and stays behind the dev flag + build define.

**Normal editing:** You rarely touch this folder unless extending CI smoke proofs.
