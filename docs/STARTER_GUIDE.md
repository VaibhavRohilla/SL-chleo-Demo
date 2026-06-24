# SL-Engine Starter Guide

Extended guide for tuning the generated classic slot starter after first run.

## First 15 minutes

1. `pnpm install`
2. `pnpm assets`
3. `pnpm run dev`
4. Open `src/` — read the folder README in the area you need (start with `src/game/README.md`)
5. Edit game identity and mechanics in `src/game/slot.config.ts`
6. Edit visuals in `src/presentation/template.config.ts` (background, frame, reel window, spin feel)
7. Tune HUD under `src/presentation/hud/`
8. `pnpm run doctor`
9. `pnpm run build`

## Open folder test

Open `src/` and navigate by folder name. Each top-level folder has a short README explaining ownership, what to edit, and what to avoid.

| Folder | You will find |
|---|---|
| `src/game/` | Slot rules, symbols, paytable, bet steps, feature switches |
| `src/presentation/` | Visual layout, HUD, audio, boot/loading, win presentation |
| `src/integration/` | Backend/RGS result source, recovery, lifecycle hooks |
| `src/internal/` | Generator/engine composition glue — normally do not edit |
| `src/dev/` | Smoke/dev-only utilities |
| `src/examples/` | Optional examples — not required for normal editing |

## Where do I change X?

| Task | Location |
|---|---|
| Game ID / name / version | `src/game/slot.config.ts` |
| Symbols / paytable / reels | `src/game/slot.config.ts` |
| Bet steps | `src/game/totalBetSteps.ts` |
| Asset intent | `src/game/assets.intent.ts` |
| Symbol intent | `src/game/symbols.intent.ts` |
| Feature packs | `src/game/features.config.ts` |
| Visual layout / spin feel | `src/presentation/template.config.ts` |
| HUD | `src/presentation/hud/` |
| Audio | `src/presentation/audio.config.ts` |
| Boot / loading | `src/presentation/boot.config.ts` |
| Win overlay / timing | `src/presentation/winOverlay.config.ts`, `winTiming.config.ts` |
| Backend / RGS result source | `src/integration/resultSource.backend.ts` |
| Demo result source | `src/integration/resultSource.demo.ts` (impl: `src/game/DemoResultSource.ts`) |
| Result source switch | `src/integration/resultSource.ts` |
| Recovery storage | `src/integration/recoveryStorage.ts` |
| Lifecycle hooks | `src/integration/hooks.ts` |
| Engine composition glue | `src/internal/` |
| Bootstrap entry | `src/main.ts` |
| Optional examples | `src/examples/` |

## Source layout

Each folder includes a short README (`src/game/README.md`, etc.) with edit guidance.

| Folder | Ownership |
|---|---|
| `src/game/` | Slot definition and symbol/bet authority |
| `src/presentation/` | Visual, HUD, audio, boot, win presentation |
| `src/integration/` | Backend, recovery, and hooks host seams |
| `src/internal/` | Generator/engine composition glue — normally do not edit |
| `src/dev/` | Smoke/dev-only utilities |
| `src/examples/` | Optional examples only |

## Game identity

**Single source of truth:** `src/game/slot.config.ts` (`gameId`, `gameName`, `version`).

`build-config.json` `game.id` / `game.name` are stamped to match at project generation (build/dev tooling).  
`template.config.ts` is visual layout only — it must not define a competing identity.

## Topology vs visual layout

**`src/presentation/template.config.ts`** — reel window position/size, masks, symbol sizing, portrait/landscape profiles, spin feel preset.

**`src/game/slot.config.ts`** — reel count, rows per reel, strips, symbols, paytable, evaluation mode.

Changing the template reel window alone does not change math topology. Update both files when changing grid shape.

## Symbol and asset reskin workflow

**Authority:** `src/game/slot.config.ts` (`symbols`, paytable, strips).

Intent files are doctor validation mirrors — not a second source of truth:

| Step | File / command | Purpose |
|---|---|---|
| 1 | `src/game/slot.config.ts` | Symbol ids, names, `spriteKey`, paytable |
| 2 | `src/game/symbols.intent.ts` | Mirror symbol ids and `assetKey` for doctor |
| 3 | `src/game/assets.intent.ts` | Declare asset keys, paths, bundles for doctor |
| 4 | `assets/` | Source art and audio on disk |
| 5 | `pnpm assets` | Regenerate `assets/manifest.json` |
| 6 | `pnpm run doctor` | Catch mismatches across the chain |

If doctor reports a mismatch, edit the **authority** file first (`slot.config.ts` or `assets/`), then update the intent file it names, then rerun `pnpm assets` if manifest keys changed.

## Spin feel

Set preset in `template.config.ts`:

```ts
spinFeel: { preset: 'premium' }
```

Supported presets: `classic`, `premium`, `snappy`, `heavy`, `arcade`.  
If omitted, falls back to `build-config.json` via `starterRuntimeBuildConfig` in `src/internal/buildConfigRuntime.ts`.

## Audio

Spin feel audio cues: `src/presentation/audio.config.ts` (wired in `main.ts` via `spinFeelOverrides.audioCues`).

List referenced keys in `REFERENCED_AUDIO_ASSET_KEYS` so `pnpm run doctor` validates assets.

## Hooks

Edit `src/integration/hooks.ts`. Wiring is centralized in `src/integration/registerHooks.ts`.

## Commercial HUD

Configured in `src/presentation/hud/hudConfig.ts` (`preset: 'commercial-slot'`, bottom-console layout).  
Optional board authoring patterns live in `src/examples/hud/boardExamples.ts` (not imported by default).

Run `pnpm assets` and `pnpm run doctor` after HUD or asset changes.

## Symbol presentation overrides

For presentation-only symbol substitution, see the commented `symbolDefinitionResolver` example in `src/main.ts`. Backend symbol IDs and payout behavior remain authoritative in `slot.config.ts`.

## Doctor

`pnpm run doctor` validates build config, template values, manifest references, assets on disk, and common mistakes. It validates asset keys you list — not every runtime `audioBus.play` call.

## Project structure

The table above is the quick map. Folder READMEs under `src/*/` explain each area in more detail.

| Path | Purpose |
|---|---|
| `src/game/README.md` | Slot authority — start here for math/symbols |
| `src/presentation/README.md` | Visuals, HUD, audio, boot |
| `src/integration/README.md` | Backend, recovery, hooks |
| `src/internal/README.md` | Composition glue — avoid unless maintaining starter |
| `src/main.ts` | Bootstrap entry |
| `src/dev/smokeDevEntry.ts` | Opt-in CI smoke harness (`?slTest=1`) |
| `assets/` | Source art + generated manifest |
| `vendor/sl-engine/` | Vendored engine runtime |

See also [INTEGRATION.md](./INTEGRATION.md) and [ASSET_PIPELINE.md](./ASSET_PIPELINE.md).
