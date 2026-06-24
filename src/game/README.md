# `src/game/` — slot rules and game truth

**What belongs here:** Game identity, reel topology, symbols, paytable, bet steps, feature switches, and doctor intent mirrors for assets/symbols.

**Edit first:** `slot.config.ts` — canonical authority for `gameId`, symbols, strips, rows, and paytable.

**Also edit when needed:**
- `totalBetSteps.ts` — bet ladder (keep in sync with HUD bet panel)
- `features.config.ts` — feature packs and governed presentation surfaces
- `symbols.intent.ts` / `assets.intent.ts` — doctor validation mirrors after reskinning
- `DemoResultSource.ts` — demo spin math only (local dev; wired via `src/integration/`)

**Do not treat as separate truth:** Intent files mirror `slot.config.ts` for tooling — update authority first, then mirror.

**Avoid unless you know why:** `demoResultSourceShared.ts` (shared demo helpers), `GameUI.ts` / `WinFormatter.ts` (host UI/formatting hooks).
