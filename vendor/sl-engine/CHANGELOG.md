# Changelog

All notable changes to this project will be documented in this file.

## Unreleased

## [0.2.0-rc.1] - 2026-06-23

### Breaking Changes

- **Package boundary split:** Expert composition and template-authoring symbols moved from `@fnx/sl-engine` to `@fnx/sl-engine/composition`. The root barrel is pilot-only (`bootstrap`, outcomes, HUD, config types). **No backward-compat re-exports** on root.
- Update imports for symbols such as `SceneManager`, `SlotGameScene`, `defineSlotTemplateIntent`, `applySlotFeaturePacks`, `ProductionSpinEntryGate`, and feature-pack builders — use `@fnx/sl-engine/composition`.

### Added

- `@fnx/sl-engine/composition` subpath export (`dist/composition/**`).
- `docs/reference/PUBLIC_API_INVENTORY.json` — committed multi-barrel export manifest.
- Governance: `publicApiInventory.governance.test.ts`; multi-tier `PUBLIC_API_DOC_CONTRACT` in `API_REFERENCE.md`.

### Changed

- Generated starters and template doctors import authoring symbols from `@fnx/sl-engine/composition`.
- `pnpm docs:exports` validates root/composition/testing/recovery barrels, overlap guards, and inventory drift.

### Notes

- `bootstrap()` integrators using only the recommended pilot path are unchanged if they never imported expert symbols from root.
- See `docs/maintainer/API_CLOSURE_MIGRATION_NOTE.md` — **Composition subpath split (0.2.0)**.

## [0.1.0-rc.1] - 2026-06-13

### Breaking Changes

- **P1.6 runtime legacy purge:** Removed `EffectLayerOptions.useStockPlannerLaneRegistry` / `ScreenEffectsOptions.useStockPlannerLaneRegistry` (default planner lane is `'presentation'`; use `explicitPlannerLaneForEnqueue` to override). Removed dead `toWaysWin`, `ReelSymbolStrip.bufferRowCount`, and `slotConfigEnablesDeferredOrientationProfiles`. `SlotScene` no longer reads `slotConfig.orientation`; use bootstrap `orientation` and `SceneContext.orientationResolution` / `dualOrientationLayoutProfilesActive`. Per-orientation profiles require `orientation.enabled: true` at `Game` construction (no partial apply while disabled).
- **EDGE-4 SpinFlow API closure:** Removed legacy `SpinFlow.setCallbacks` view seams (`onPresentWins`, `onSkipAnimations`, `onSpinEnd`, `onSkipWinsRequested`, `onMechanicEvent`, `onBoardReconciliationSeam`, `onSpinCycleSettledEvent`). Expert/custom runtime wiring must use `IStockSpinEngineExecution` via `attachStockSpinEngineExecution()` and coordinator-only `wireRuntimeCoordinators()`.
- Kickoff hard-fails with `SPINFLOW_STOCK_EXECUTION_REQUIRED` when stock execution is not attached.

### Added

- `docs/maintainer/API_CLOSURE_MIGRATION_NOTE.md` — expert-path migration guide.
- `@fnx/sl-engine/testing`: `createHarnessMinimalStockSpinEngineExecution`, `attachHarnessMinimalStockSpinEngineExecution`.
- Governance: `edge4SpinFlowLegacyRemovalClosure.governance.test.ts`.

### Changed

- Mid-spin dispatch paths require stock execution (fail-fast; no legacy callback fallback).
- Test harnesses migrated to stock execution mocks (in-repo `tests/test/helpers/flow/createMockStockSpinEngineExecution.ts`; public `/testing` baseline: `createHarnessMinimalStockSpinEngineExecution`).
- Skip-wins path requires attached stock execution when skip-eligible (no optional `executeSkipWinsRequested` no-op).
- EDGE-4 starter governance scans starter-authored sources only (excludes vendored `vendor/sl-engine/**`).

### Notes

- Generated starters and `bootstrap()` integrators are unchanged.
- See migration note for semver pin guidance (`0.1.0-rc.1` tarballs).

## [0.1.0-rc.0] - 2026-06-12

### Added

- Controlled pilot release candidate for `@fnx/sl-engine` and `@fnx/create-sl-engine`.
- Standalone generator with classic, gravity, and ragged-gravity starter paths.
- Public `@fnx/sl-engine/recovery` subpath for client recovery capture, validation, and bootstrap restore.
- Shipped integrator, reference, and evaluation docs in the npm package (archive excluded).
- Reference backend result-source example under `examples/backend/`.
- External tarball pilot proof (`pnpm pilot:proof`) and PILOT reviewer pack artifacts.

### Changed

- Starter `pnpm` install policy: `esbuild` override moved from `package.json#pnpm` to `pnpm-workspace.yaml` (pnpm 11+).
- Docs and governance gates aligned for buyer-safe scoped pilot claims.

### Notes

- Tarball delivery only; public npm not published for this RC.
- Frontend pilot scope: classic and gravity starters proven; advanced mechanics require separate scope.

## [0.0.1] - 2026-04-15

### Breaking Changes

- Removed dead `runtime/skip/SkipCheckpoints.ts`; win-presentation skip/recovery gates live in `runtime/winPresentation/WinPresentationLifecycleAuthority.ts`.
- `ProductionSpinEntryGateDeps` / `SpinEntryAuthorityDeps`: `getTurboPrimingTarget` renamed to `getTurboDurationTarget` (same `ITurboDurationTarget` contract — SpinFeel reel timing wiring only; not `SpinRuntimePreferences`).

### Changed

- **Authority consolidation (runtime):** Stock SpinFlow callback bodies, reel/strip subscriptions, and planner bind live in `stockSpinFlowEngineIntegration.ts`; `SpinLifecycleBinder` is thin (spin start + Vitest seams). Classic grid-stop uses `ReelsView.subscribeClassicSymbolDisplayStripStopCompleteObserver` (game hooks first, engine observer after). Spin-loop fade eligibility is `SpinFlow.consumeStockSpinLoopFadeEligibility`; `SpinPresentationLifecycleState` holds audio handles only.
- **Skip / interrupt:** `SKIP_AND_INTERRUPT_CONTRACT.md` — single entry `SpinFlow.handleRuntimeInterruption`; no `GameHandle.requestSpinInterrupt`, no public `ITimelinePlanner.skip` / `CommandQueue.skip`, no `WinPresenterStrategy.skip`. Recovery uses `requestRecoverySettleNow` / `SpinFlow.internalRecoveryClearSkipAfterHydrate` (hydrate hook only).
- **Win pre-present hook:** `WinPresentationCoordinator` defaults to `beforePresentWinsOnError: 'abort'` (no env gate). Opt-in `'continue'` only when explicitly set.
- **Async failures:** Stock `timelinePlanner.play()` paths surface rejections via `SpinFlow.surfaceAsyncTimelineFailure`. `awaitSpinDomainTimelineBeforeWinPresentation` no longer swallows `play()` failures.
- **Spin lifecycle layout:** `SpinLifecycleCallbacksConfig` and `stockSpinLifecycleBridges.ts` remain the bridge layer; integration installs them.
- **Vitest:** global `afterEach` resets `PlannerAuthorityLaneRegistry` (`src/test/vitestSetup.ts`) to avoid lane leakage between tests.
- **Docs:** `SKIP_AND_INTERRUPT_CONTRACT.md` / `runtime/README.md` synchronized to code.
- **Planner lane (view):** `enqueueWithResolvedPlannerLane` in `PlannerCommandAuthority.ts`; `EffectLayer` / `ScreenEffects` default to **`presentation`** lane for effect enqueue; optional `explicitPlannerLaneForEnqueue` overrides the default. (`useStockPlannerLaneRegistry` was removed in P1.6 — no registry fallback lane.)

## [1.0.0] - 2026-02-06

### Added
- **SDK Production Core Pack v1** implementation across all systems.
- **Outcome Adapter Architecture**:
  - `NormalizedSpinOutcome` discriminated union for CASCADE, LINES, WAYS, CLUSTER.
  - `OutcomeAdapterRegistry` with deterministic resolution (priority/ambiguity).
  - `FeatureSchemaRegistry` for runtime feature payload validation.
  - `AdapterDiagnosticsReport` for conversion traceability.
- **Fixture Runner & Replay**:
  - `FixturePack` format supporting RAW and NORMALIZED entries.
  - `OutcomeReplayRunner` for deterministic replay of spin outcomes.
  - `stableStringify` for consistent JSON serialization.
- **Skip Standardization**:
  - `SkipPolicy` system (NONE, FAST_FORWARD, SETTLE_NOW).
  - `SkipController` with "Strongest Wins" arbitration.
  - `ISkippableExecution` and `applySkipIfNeeded` for engine integration.
- **Pooling Leak Detection**:
  - `PoolTracker` (DEV-only) for tracking object lifecycle.
  - Leak detection assertions for tests and development.

### Changed
- Refactored SDK entry points to ensure clean public API exports.
- Standardized error codes across `SDKContractError`, `SDKStateError`, and `SDKDevError`.

### Breaking Changes
- Backend responses MUST now be routed through the `OutcomeAdapterRegistry` conversion pipeline.
- Slot lifecycle is owned by `SpinFlow` / `SlotStateMachine` (`SlotState`); parallel `GamePhase` / `PhaseController` were removed from the public SDK surface.
