# Chleodemo — SL-Engine Starter

Production-oriented integration shell for a classic slot game on the vendored `@fnx/sl-engine` runtime. Replace art, tune config, wire your RGS result source, and ship from this project.

## Run

```bash
pnpm install
pnpm assets
pnpm run dev
pnpm run build
pnpm run doctor
pnpm typecheck
```

## Open `src/` — where things live

Open `src/` first. Each folder name explains ownership; short READMEs inside each folder answer what to edit.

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

## Demo-only

- `src/integration/resultSource.demo.ts` → `src/game/DemoResultSource.ts` — local deterministic spins (default mode)
- `?slTest=1` — browser smoke harness (`src/dev/smokeDevEntry.ts`, CI/dev only)

## SL-Engine does not own

Wallet, RTP, math/RNG, backend retry, certification, compliance, or operator settlement. Those remain backend/RGS responsibilities.

## Deeper docs

- [docs/STARTER_GUIDE.md](docs/STARTER_GUIDE.md) — tuning walkthrough
- [docs/INTEGRATION.md](docs/INTEGRATION.md) — backend and recovery
- [docs/ASSET_PIPELINE.md](docs/ASSET_PIPELINE.md) — asset pipeline

The vendored runtime is documented in [vendor/sl-engine/README.md](vendor/sl-engine/README.md).

Maintainer-only generator contracts live under `docs/maintainer/` (not required for integration).

## Verification (monorepo)

From the SL-Engine repo root, generated classic starter HUD texture proof:

```bash
pnpm test:generated -- --commercial-texture-proof
```
