import { bootstrap } from '@fnx/sl-engine';

import type { BootstrapInput, GameHandle, IReelsView } from '@fnx/sl-engine';
import { isAuthoredWinPresenterOverrides, type StarterGameDefinition } from './internal/composeEngineGameDefinition.ts';
import { gameDefinition } from './internal/gameDefinition.ts';
import { runtimeShellConfig } from './presentation/hud/index.ts';
import { createWinPresenterOverrideGameSceneFactory } from '@fnx/sl-engine/composition';
import {
  createTemplateHookPresentationSurfaces,
  notifyTemplateBootComplete,
  notifyTemplateBootStart,
  notifyTemplateError,
  notifyTemplateStartGame,
  registerTemplateHooks,
} from './integration/registerHooks.ts';
import { templateHooks } from './integration/hooks.ts';
import { createGameUI } from './game/GameUI.ts';
import { createWinFormatter } from './game/WinFormatter.ts';
import { loadInitialRecoveryStateForBootstrap } from './integration/recoveryStorage.ts';
import { createDefaultLocaleService } from './locales/createLocaleService.ts';

export type StarterBootstrapOverrides = {
  bootConfig?: BootstrapInput['bootConfig'];
  winPresenterConfigOverrides?: StarterGameDefinition['winPresenterConfigOverrides'];
  diagnostics?: BootstrapInput['diagnostics'];
  skipInitialRecovery?: boolean;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
};

let currentHandle: GameHandle | null = null;

export function buildBootstrapInput(overrides: StarterBootstrapOverrides = {}): BootstrapInput {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Starter: #game-canvas element not found');
  }
  overrides.onCanvasReady?.(canvas);

  const localeService = createDefaultLocaleService();
  const audioProfile = gameDefinition.audioConfig;
  const winPresenterConfigOverrides =
    overrides.winPresenterConfigOverrides ?? gameDefinition.winPresenterConfigOverrides;
  const initialRecoveryState = overrides.skipInitialRecovery
    ? undefined
    : loadInitialRecoveryStateForBootstrap();

  // symbolDefinitionResolver is presentation-only; it must never override math/RTP authority.
  // Example (commented; enable when a title needs runtime sprite/atlas substitution):
  // symbolDefinitionResolver: (symbolId) =>
  //   gameDefinition.slotConfig.symbols.find((entry) => entry.id === symbolId) ?? null,

  return {
    canvas,
    slotConfig: gameDefinition.slotConfig,
    backgroundColor: gameDefinition.canvasBackgroundColor,
    gameUI: createGameUI(),
    winFormatter: createWinFormatter(),
    spinFeel: gameDefinition.spinFeelPreset,
    spinFeelOverrides: {
      ...(gameDefinition.spinFeelOverrides ?? {}),
      audioCues: audioProfile.spinFeelAudioCues,
    },
    bootConfig: overrides.bootConfig ?? gameDefinition.bootConfig,
    background: gameDefinition.background,
    frame: gameDefinition.frame,
    layout: gameDefinition.layout,
    reelMasks: gameDefinition.reelMasks,
    orientation: gameDefinition.orientation,
    classicReelBufferPolicy: gameDefinition.classicReelBufferPolicy,
    resultSource: gameDefinition.createResultSource(),
    featurePacks: gameDefinition.featureConfig.featurePacks,
    governedPresentationSurfaces: [
      ...gameDefinition.featureConfig.governedPresentationSurfaces,
      ...createTemplateHookPresentationSurfaces(templateHooks, {
        reelCount: gameDefinition.slotConfig.layout.reelCount,
      }),
    ],

    ...(isAuthoredWinPresenterOverrides(winPresenterConfigOverrides)
      ? {
          scenes: {
            game: createWinPresenterOverrideGameSceneFactory(winPresenterConfigOverrides),
          },
        }
      : {}),

    locale: { locale: 'en', localeService },
    accessibility: { reducedMotion: false },

    useDefaultHud: true,
    runtimeShell: runtimeShellConfig,
    maxDpr: 2,
    logLevel: 'debug',

    ...(overrides.diagnostics ? { diagnostics: overrides.diagnostics } : {}),
    ...(initialRecoveryState ? { initialRecoveryState } : {}),

    onLoadingSceneShown: () => {
      const preloader = document.getElementById('preloader');
      if (preloader) preloader.classList.add('hidden');
    },

    onBootLoadFailed: (error: Error) => {
      notifyTemplateError(templateHooks, { source: 'boot', error });
      console.error('[Starter] Boot load failed:', error.message);
      const preloader = document.getElementById('preloader');
      if (preloader) {
        preloader.classList.remove('hidden');
        const label = localeService.get('error.loadFailed');
        preloader.textContent = `${label}: ${error.message}`;
        preloader.style.color = '#e74c3c';
      }
    },
  };
}

export async function bootstrapStarterApp(overrides: StarterBootstrapOverrides = {}): Promise<void> {
  try {
    notifyTemplateBootStart(templateHooks, {
      gameId: gameDefinition.slotConfig.gameId,
      gameName: gameDefinition.slotConfig.gameName,
      version: gameDefinition.slotConfig.version,
    });

    if (currentHandle && !currentHandle.isDestroyed) {
      await currentHandle.destroy();
      currentHandle = null;
    }

    const handle = await bootstrap(buildBootstrapInput(overrides));
    currentHandle = handle;

    const bootCompleteContext = {
      gameId: gameDefinition.slotConfig.gameId,
      gameName: gameDefinition.slotConfig.gameName,
      version: gameDefinition.slotConfig.version,
      spinFeelPreset: handle.resolvedConfig.spinFeelPreset ?? gameDefinition.spinFeelPreset,
      size: `${handle.resolvedConfig.width}x${handle.resolvedConfig.height}`,
    };
    registerTemplateHooks(handle, templateHooks);
    notifyTemplateBootComplete(templateHooks, bootCompleteContext);
    notifyTemplateStartGame(templateHooks, bootCompleteContext);

    const log = handle.getAdvanced().logger;
    log?.info('[Starter] Game started', {
      game: gameDefinition.slotConfig.gameId,
      spinFeelPreset: handle.resolvedConfig.spinFeelPreset,
      size: `${handle.resolvedConfig.width}x${handle.resolvedConfig.height}`,
    });

    const overlay = handle.getOverlayContainer();
    const reels: IReelsView | null = handle.getReelsView();
    if (overlay) log?.info('[Starter] Overlay container available');
    if (reels) log?.info('[Starter] Reels view available');
  } catch (error) {
    notifyTemplateError(templateHooks, { source: 'startup', error });
    console.error('[Starter] Fatal startup error:', error);
    throw error;
  }
}

export function getStarterGameHandle(): GameHandle | null {
  return currentHandle;
}

export function setStarterGameHandle(handle: GameHandle | null): void {
  currentHandle = handle;
}

function isSmokeDevMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('slTest') === '1';
}

async function startBrowserApp(): Promise<void> {
  if (__STARTER_SMOKE_ENABLED__ && isSmokeDevMode()) {
    const { startStarterWithSmokeHarness } = await import('./dev/smokeDevEntry.ts');
    await startStarterWithSmokeHarness();
    return;
  }

  await bootstrapStarterApp();
}

void startBrowserApp();
