import { EngineEventRegistry } from '@fnx/sl-engine';
import type { GameHandle, IReelsView, LayoutState } from '@fnx/sl-engine';
import type {
  ClassicNaturalLandingProbe,
  CommercialHudBrowserProbe,
  CommercialHudPanelExerciseResult,
} from '@fnx/sl-engine/testing';
import type { StarterGameDefinition } from '../internal/composeEngineGameDefinition.ts';
import { isAuthoredWinPresenterOverrides } from '../internal/composeEngineGameDefinition.ts';

export type StarterBrowserSmokeSpinResult = {
  kind: string;
  totalWin: number | null;
  spinId: string | null;
  stageCount: number | null;
  failure: string | null;
  expectedFinalGrid: number[][] | null;
};

export type StarterBrowserSmokeLayout = {
  rowsPerReel: number[];
};

export type StarterBrowserSmokeBoard = {
  columns: Array<Array<number>>;
  columnLengths: number[];
};

export type StarterBrowserSmokeRecoveryProof = {
  schemaVersion: number;
  validated: boolean;
  spinSnapshotPresent: boolean;
  boardGeometryRowCounts: number[] | null;
  capturedSpinId: string | null;
};

export type StarterBrowserSmokeState = {
  ready: boolean;
  bootCount: number;
  destroyCount: number;
  spinStartedCount: number;
  spinCompletedCount: number;
  lastSpin: StarterBrowserSmokeSpinResult | null;
  lastError: string | null;
  canvasConnected: boolean;
  canvasHostToken: string | null;
  handleDestroyed: boolean | null;
  handleRunning: boolean;
  layout: StarterBrowserSmokeLayout;
  board: StarterBrowserSmokeBoard | null;
  classicStopProbe: ClassicNaturalLandingProbe | null;
  commercialHudProbe: CommercialHudBrowserProbe | null;
  commercialHudPanelExercise: CommercialHudPanelExerciseResult | null;
  recoveryProof: StarterBrowserSmokeRecoveryProof | null;
};

export type BrowserSmokeHandleAccess = {
  getHandle(): GameHandle | null;
  setHandle(handle: GameHandle | null): void;
  reboot(): Promise<void>;
};

export type StarterTestingApi = Pick<
  typeof import('@fnx/sl-engine/testing'),
  | 'enableRuntimeDebugSnapshotForHarness'
  | 'readClassicNaturalLandingProbe'
  | 'readCommercialHudBrowserProbe'
  | 'exerciseCommercialHudPanelsForTest'
  | 'waitForNextSpinReadyForTest'
>;

type BrowserSmokeHarnessConfig = {
  rowsPerReel: readonly number[];
  winPresenterConfigOverrides: StarterGameDefinition['winPresenterConfigOverrides'];
  bootConfig: StarterGameDefinition['bootConfig'];
};

/**
 * Single cast boundary between root `@fnx/sl-engine` handles and `@fnx/sl-engine/testing`
 * probes. Bundled public subpaths share one runtime graph; nominal .d.ts chunk splits
 * must not leak into starter smoke code.
 */
function smokeHandleForTesting(handle: GameHandle | null | undefined) {
  return handle as Parameters<StarterTestingApi['readClassicNaturalLandingProbe']>[0];
}

declare global {
  interface Window {
    __SL_ENGINE_TEST__?: {
      waitForReady(): Promise<StarterBrowserSmokeState>;
      spinOnce(options?: { fastPlayEnabled?: boolean }): Promise<StarterBrowserSmokeSpinResult>;
      exerciseCommercialHudPanels(): Promise<StarterBrowserSmokeState>;
      captureRecoverySnapshot(): Promise<StarterBrowserSmokeRecoveryProof>;
      destroy(): Promise<StarterBrowserSmokeState>;
      reboot(): Promise<StarterBrowserSmokeState>;
      getState(): StarterBrowserSmokeState;
    };
  }
}

const browserSmokeState: StarterBrowserSmokeState = {
  ready: false,
  bootCount: 0,
  destroyCount: 0,
  spinStartedCount: 0,
  spinCompletedCount: 0,
  lastSpin: null,
  lastError: null,
  canvasConnected: false,
  canvasHostToken: null,
  handleDestroyed: null,
  handleRunning: false,
  layout: { rowsPerReel: [] },
  board: null,
  classicStopProbe: null,
  commercialHudProbe: null,
  commercialHudPanelExercise: null,
  recoveryProof: null,
};

let readyResolver: ((state: StarterBrowserSmokeState) => void) | null = null;
let readyRejecter: ((error: Error) => void) | null = null;
let readyPromise = createReadyPromise();
let smokeUnsubscribers: Array<() => void> = [];
let harnessConfig: BrowserSmokeHarnessConfig | null = null;
let handleAccess: BrowserSmokeHandleAccess | null = null;
let testingApi: StarterTestingApi | null = null;

function createReadyPromise(): Promise<StarterBrowserSmokeState> {
  return new Promise((resolve, reject) => {
    readyResolver = resolve;
    readyRejecter = reject;
  });
}

export function isBrowserSmokeHookEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('slTest') === '1';
}

export function configureBrowserSmokeHarness(
  config: BrowserSmokeHarnessConfig,
  access: BrowserSmokeHandleAccess,
): void {
  harnessConfig = config;
  handleAccess = access;
  browserSmokeState.layout = { rowsPerReel: [...config.rowsPerReel] };
}

function readBrowserSmokeBoard(): StarterBrowserSmokeBoard | null {
  const handle = handleAccess?.getHandle() ?? null;
  const reels = handle?.getReelsView();
  if (!reels || !harnessConfig) return null;

  const readback = reels as IReelsView & {
    getReelSymbols?: (reelIndex: number) => number[];
  };
  const rowsPerReel = harnessConfig.rowsPerReel;
  const columns = rowsPerReel.map((expectedRows, reel) => {
    if (typeof readback.getReelSymbols === 'function') {
      return [...readback.getReelSymbols(reel)];
    }

    const column: number[] = [];
    for (let row = 0; row < expectedRows; row += 1) {
      const symbol = reels.getSymbolAt(reel, row);
      if (!symbol) break;
      column.push(symbol.getSymbolId());
    }
    return column;
  });

  return {
    columns,
    columnLengths: columns.map((column) => column.length),
  };
}

function readClassicStopProbe(): StarterBrowserSmokeState['classicStopProbe'] {
  if (!testingApi) return null;
  const probe = testingApi.readClassicNaturalLandingProbe(smokeHandleForTesting(handleAccess?.getHandle() ?? null));
  return probe ? { ...probe } : null;
}

function readCommercialHudProbe(): StarterBrowserSmokeState['commercialHudProbe'] {
  if (!testingApi) return null;
  const probe = testingApi.readCommercialHudBrowserProbe(smokeHandleForTesting(handleAccess?.getHandle() ?? null));
  if (!probe) return null;
  return {
    ...probe,
    controls: probe.controls.map((control) => ({ ...control })),
  };
}

export function readBrowserSmokeState(): StarterBrowserSmokeState {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  const handle = handleAccess?.getHandle() ?? null;
  browserSmokeState.canvasConnected = !!canvas?.isConnected;
  browserSmokeState.canvasHostToken = canvas?.dataset.slSmokeHostToken ?? null;
  browserSmokeState.handleDestroyed = handle?.isDestroyed ?? null;
  browserSmokeState.handleRunning = handle?.isRunning() ?? false;
  if (harnessConfig) {
    browserSmokeState.layout = { rowsPerReel: [...harnessConfig.rowsPerReel] };
  }
  browserSmokeState.board = readBrowserSmokeBoard();
  browserSmokeState.classicStopProbe = readClassicStopProbe();
  browserSmokeState.commercialHudProbe = readCommercialHudProbe();
  return {
    ...browserSmokeState,
    layout: { rowsPerReel: [...browserSmokeState.layout.rowsPerReel] },
    board: browserSmokeState.board
      ? {
          columns: browserSmokeState.board.columns.map((column) => [...column]),
          columnLengths: [...browserSmokeState.board.columnLengths],
        }
      : null,
    lastSpin: browserSmokeState.lastSpin ? { ...browserSmokeState.lastSpin } : null,
    recoveryProof: browserSmokeState.recoveryProof ? { ...browserSmokeState.recoveryProof } : null,
    classicStopProbe: browserSmokeState.classicStopProbe ? { ...browserSmokeState.classicStopProbe } : null,
    commercialHudProbe: browserSmokeState.commercialHudProbe
      ? {
          ...browserSmokeState.commercialHudProbe,
          controls: browserSmokeState.commercialHudProbe.controls.map((control) => ({ ...control })),
        }
      : null,
    commercialHudPanelExercise: browserSmokeState.commercialHudPanelExercise
      ? { ...browserSmokeState.commercialHudPanelExercise }
      : null,
  };
}

function resetReadyWaiter(): void {
  readyPromise = createReadyPromise();
}

function logSmokeMilestone(message: string, details?: Record<string, unknown>): void {
  if (!isBrowserSmokeHookEnabled()) return;
  handleAccess?.getHandle()?.getAdvanced().logger?.info(`[Starter smoke] ${message}`, details);
}

async function withSmokeTimeout<T>(label: string, timeoutMs: number, task: Promise<T>): Promise<T> {
  let timeoutId: number | null = null;
  try {
    return await Promise.race([
      task,
      new Promise<never>((_, reject) => {
        timeoutId = window.setTimeout(() => {
          reject(new Error(`Starter browser smoke: ${label} timed out after ${timeoutMs}ms.`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
    }
  }
}

function waitForSpinAdmission(handle: GameHandle, baselineSpinStartedCount: number): Promise<void> {
  if (browserSmokeState.spinStartedCount > baselineSpinStartedCount) return Promise.resolve();

  return new Promise((resolve) => {
    let unsubscribe: (() => void) | undefined;
    unsubscribe = handle.events?.on(EngineEventRegistry.SPIN_KICKOFF_ACCEPTED, () => {
      unsubscribe?.();
      resolve();
    });
  });
}

export function markSmokeBootStarting(): void {
  if (!isBrowserSmokeHookEnabled()) return;
  logSmokeMilestone('bootstrap started');
  browserSmokeState.ready = false;
  browserSmokeState.bootCount += 1;
  browserSmokeState.lastError = null;
  resetReadyWaiter();
}

export function markSmokeReady(): void {
  if (!isBrowserSmokeHookEnabled()) return;
  browserSmokeState.ready = true;
  logSmokeMilestone('engine ready');
  readyResolver?.(readBrowserSmokeState());
}

export function markSmokeError(error: unknown): void {
  if (!isBrowserSmokeHookEnabled()) return;
  const message = error instanceof Error ? error.message : String(error);
  browserSmokeState.ready = false;
  browserSmokeState.lastError = message;
  readyRejecter?.(error instanceof Error ? error : new Error(message));
}

function clearSmokeSubscriptions(): void {
  for (const unsubscribe of smokeUnsubscribers) {
    unsubscribe();
  }
  smokeUnsubscribers = [];
}

export function attachBrowserSmokeLifecycle(handle: GameHandle): void {
  if (!isBrowserSmokeHookEnabled()) return;
  clearSmokeSubscriptions();
  const { SPIN_KICKOFF_ACCEPTED, SPIN_CYCLE_COMPLETE, SPIN_TERMINAL_FAILURE } = EngineEventRegistry;
  smokeUnsubscribers = [
    handle.events?.on(SPIN_KICKOFF_ACCEPTED, () => {
      browserSmokeState.spinStartedCount += 1;
    }),
    handle.events?.on(SPIN_CYCLE_COMPLETE, () => {
      browserSmokeState.spinCompletedCount += 1;
    }),
    handle.events?.on(SPIN_TERMINAL_FAILURE, (payload) => {
      browserSmokeState.lastError = payload.error.message;
    }),
  ].filter((unsubscribe): unsubscribe is () => void => typeof unsubscribe === 'function');
}

export async function destroyCurrentHandleForSmoke(): Promise<void> {
  clearSmokeSubscriptions();
  const handle = handleAccess?.getHandle() ?? null;
  if (handle && !handle.isDestroyed) {
    await handle.destroy();
  }
  handleAccess?.setHandle(null);
  browserSmokeState.ready = false;
  browserSmokeState.destroyCount += 1;
}

function serializeSpinResult(result: Awaited<ReturnType<GameHandle['runSpin']>>): StarterBrowserSmokeSpinResult {
  if (result.kind !== 'accepted') {
    const failure =
      result.kind === 'failed'
        ? `${result.terminal.name}: ${result.terminal.message}; cause=${result.terminal.causeError?.name}: ${result.terminal.causeError?.message}; context=${JSON.stringify(result.terminal.context ?? {})}`
        : 'reason' in result
          ? String(result.reason)
          : null;
    return { kind: result.kind, totalWin: null, spinId: null, stageCount: null, failure, expectedFinalGrid: null };
  }
  const outcome = result.cycleSuccess.outcome;
  const finalStage = outcome?.stages[outcome.stages.length - 1];
  return {
    kind: result.kind,
    totalWin: outcome?.totalWin ?? null,
    spinId: outcome?.spinId ?? null,
    stageCount: outcome?.stages.length ?? null,
    failure: null,
    expectedFinalGrid: finalStage?.grid.map((column) => [...column]) ?? null,
  };
}

async function captureRecoverySnapshotForSmoke(): Promise<StarterBrowserSmokeRecoveryProof> {
  const handle = handleAccess?.getHandle() ?? null;
  if (!handle || handle.isDestroyed || !browserSmokeState.ready) {
    throw new Error('Starter browser smoke: engine is not ready for recovery capture.');
  }

  const { createClientRecoveryBundle, validateClientRecoveryBundle } = await import('@fnx/sl-engine/recovery');
  const bundle = createClientRecoveryBundle(handle);
  validateClientRecoveryBundle(handle, bundle);

  const mainBoardRowCounts = (() => {
    const geometry = bundle.client.boardGeometrySnapshot;
    if (!geometry) return null;
    const runtime = geometry.runtimeRowCountsByBoardId?.main;
    if (runtime) return [...runtime];
    const mainBoard = geometry.boards.find((board) => board.boardId === 'main') ?? geometry.boards[0];
    return mainBoard ? [...mainBoard.rowCounts] : null;
  })();

  const proof: StarterBrowserSmokeRecoveryProof = {
    schemaVersion: bundle.schemaVersion,
    validated: true,
    spinSnapshotPresent: bundle.client.spinSnapshot != null,
    boardGeometryRowCounts: mainBoardRowCounts,
    capturedSpinId: bundle.client.spinSnapshot.pendingResult?.spinId ?? null,
  };
  browserSmokeState.recoveryProof = proof;
  return proof;
}

export function ensureSmokeCanvasToken(canvas: HTMLCanvasElement): void {
  if (!isBrowserSmokeHookEnabled()) return;
  canvas.dataset.slSmokeHostToken ||= 'sl-engine-generated-smoke-host';
}

export async function installBrowserSmokeHook(): Promise<void> {
  if (!isBrowserSmokeHookEnabled() || window.__SL_ENGINE_TEST__ || !handleAccess) return;

  const testingBarrel = await import('@fnx/sl-engine/testing');
  testingBarrel.enableRuntimeDebugSnapshotForHarness();
  testingApi = testingBarrel;

  window.__SL_ENGINE_TEST__ = {
    waitForReady: async () => {
      if (browserSmokeState.ready) return readBrowserSmokeState();
      return readyPromise;
    },
    exerciseCommercialHudPanels: async () => {
      const handle = handleAccess?.getHandle() ?? null;
      if (!handle || handle.isDestroyed || !browserSmokeState.ready) {
        throw new Error('Starter browser smoke: engine is not ready for HUD panel exercise.');
      }
      if (!testingApi) {
        throw new Error('Starter browser smoke: commercial HUD panel exercise reader is unavailable.');
      }
      browserSmokeState.commercialHudPanelExercise = testingApi.exerciseCommercialHudPanelsForTest(
        smokeHandleForTesting(handle),
      );
      return readBrowserSmokeState();
    },
    captureRecoverySnapshot: async () => captureRecoverySnapshotForSmoke(),
    spinOnce: async (options?: { fastPlayEnabled?: boolean }) => {
      const handle = handleAccess?.getHandle() ?? null;
      if (!handle || handle.isDestroyed || !browserSmokeState.ready) {
        throw new Error('Starter browser smoke: engine is not ready for spin.');
      }
      if (!testingApi) {
        throw new Error('Starter browser smoke: next-spin-ready waiter is unavailable.');
      }
      logSmokeMilestone('first spin ready wait started');
      await withSmokeTimeout('first spin ready', 30_000, testingApi.waitForNextSpinReadyForTest(smokeHandleForTesting(handle)));
      logSmokeMilestone('first spin ready');
      if (handle.isDestroyed) {
        throw new Error('Starter browser smoke: engine was destroyed before spin.');
      }
      logSmokeMilestone('spin lane ready');
      const spinStartedBaseline = browserSmokeState.spinStartedCount;
      const spinAdmitted = waitForSpinAdmission(handle, spinStartedBaseline);
      const spinResult = handle.runSpin(1, options?.fastPlayEnabled === true);
      await withSmokeTimeout('spin admission', 1_000, spinAdmitted);
      const result = await spinResult;
      const serialized = serializeSpinResult(result);
      browserSmokeState.lastSpin = serialized;
      if (result.kind !== 'accepted') {
        throw new Error(`Starter browser smoke: spin did not complete: ${JSON.stringify(serialized)}`);
      }
      logSmokeMilestone('spin accepted', {
        spinId: serialized.spinId,
        totalWin: serialized.totalWin,
      });
      return serialized;
    },
    destroy: async () => {
      await destroyCurrentHandleForSmoke();
      return readBrowserSmokeState();
    },
    reboot: async () => {
      if (!handleAccess) {
        throw new Error('Starter browser smoke: harness is not configured.');
      }
      await handleAccess.reboot();
      return readBrowserSmokeState();
    },
    getState: () => readBrowserSmokeState(),
  };
}

export function resolveWinPresenterConfigOverridesForBootstrap(): StarterGameDefinition['winPresenterConfigOverrides'] {
  const authored = isAuthoredWinPresenterOverrides(harnessConfig?.winPresenterConfigOverrides)
    ? harnessConfig?.winPresenterConfigOverrides
    : undefined;

  if (!isBrowserSmokeHookEnabled()) {
    return authored;
  }

  const smokeSkipPolicy = {
    winCycle: {
      behavior: 'skip' as const,
    },
    noWinDelayMs: 0,
    winCompleteDelayMs: 0,
  };

  return {
    ...(authored ?? {}),
    modePolicies: {
      ...(authored?.modePolicies ?? {}),
      manual: {
        ...(authored?.modePolicies?.manual ?? {}),
        ...smokeSkipPolicy,
      },
      fastPlay: {
        ...(authored?.modePolicies?.fastPlay ?? {}),
        ...smokeSkipPolicy,
      },
    },
  };
}

export function resolveBootConfigForBootstrap(): StarterGameDefinition['bootConfig'] {
  const bootConfig = harnessConfig?.bootConfig;
  if (!bootConfig) {
    throw new Error('Starter browser smoke harness is not configured.');
  }
  return isBrowserSmokeHookEnabled() ? { ...bootConfig, skipStartScreen: true } : bootConfig;
}

export function resolveDiagnosticsForBootstrap(): BootstrapDiagnostics | undefined {
  return isBrowserSmokeHookEnabled() ? { enableRuntimeDebugSnapshot: true } : undefined;
}

type BootstrapDiagnostics = NonNullable<import('@fnx/sl-engine').BootstrapInput['diagnostics']>;

export function subscribeBrowserSmokeLayout(handle: GameHandle): void {
  const container = document.getElementById('game-container');
  const preloader = document.getElementById('preloader');
  if (!container) return;

  const applyLayout = (state: LayoutState): void => {
    container.setAttribute('data-orientation', state.orientation);
    container.setAttribute('data-scale', state.scale.toFixed(4));
    container.style.setProperty('--design-width', String(state.designWidth));
    container.style.setProperty('--design-height', String(state.designHeight));
    container.style.setProperty('--scale', String(state.scale));

    if (preloader && !preloader.classList.contains('hidden')) {
      const pxW = state.visibleBounds.width * state.scale;
      const pxH = state.visibleBounds.height * state.scale;
      preloader.style.width = `${Math.round(pxW)}px`;
      preloader.style.height = `${Math.round(pxH)}px`;
    }
  };

  applyLayout(handle.getAdvanced().layout);
  handle.events?.on(EngineEventRegistry.VIEW_LAYOUT_CHANGE, (state: LayoutState) => {
    applyLayout(state);
  });
}
