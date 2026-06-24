# Backend and recovery integration

## Result source (demo vs backend)

| Path | Role |
|---|---|
| `src/integration/resultSource.ts` | Factory switch — wire production here |
| `src/integration/resultSource.demo.ts` | Demo entry (delegates to `src/game/DemoResultSource.ts`) |
| `src/integration/resultSource.backend.ts` | Typed backend/RGS adapter stub |
| `src/internal/gameDefinition.ts` | Passes `createStarterResultSource(slotConfig)` into composition |

**Demo-only:** `DemoResultSource` generates client-side outcomes for local dev. Never ship it for real-money play.

**Production:** Set `STARTER_RESULT_SOURCE_MODE` to `'backend'` in `resultSource.ts` and implement `resultSource.backend.ts`:

1. Call your HTTP/WebSocket/RGS transport in `fetchSpinOutcomeFromBackend`.
2. Map the backend DTO to `SpinOutcome` (explicit mapping — do not trust raw JSON).
3. Validate with `validateOutcome(outcome, slotConfig)` before returning.
4. Handle duplicate spins / retries with **host idempotency** — the engine does not re-roll math.

**Host owns:** outcomes, RNG, RTP, wallet settlement, compliance, retry policy.  
**Engine owns:** presenting validated outcomes and spin lifecycle.

## Recovery persistence

| Path | Role |
|---|---|
| `src/integration/recoveryStorage.ts` | localStorage example for client recovery bundles |
| `@fnx/sl-engine/recovery` | `createClientRecoveryBundle`, `validateClientRecoveryBundle` |

The recovery bundle is a **client handoff artifact** for UI resume after reload — not wallet truth.

- **Load:** `loadInitialRecoveryStateForBootstrap()` → pass to `bootstrap({ initialRecoveryState })` (wired in `main.ts`).
- **Save:** call `saveClientRecoveryFromHandle(handle)` after stable checkpoints (e.g. spin cycle complete).
- **Clear:** `clearPersistedClientRecovery()` when the backend confirms settlement or on logout.

**Do not store** balances, certified outcomes, or raw backend DTOs as authoritative client truth.

## Browser smoke harness (CI only)

Append `?slTest=1` to the dev URL to enable the opt-in harness (`src/dev/smokeDevEntry.ts`). This imports `@fnx/sl-engine/testing` and must not ship in player bundles.

Recovery capture for smoke proofs lives in the harness — production hosts should use `recoveryStorage.ts` instead.

## What the frontend engine does not own

- RGS / wallet / ledger
- Math, RTP, certification
- Backend retry, fraud, KYC, responsible gaming
- Operator sign-off or casino certification
