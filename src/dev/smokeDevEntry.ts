/**
 * Opt-in browser smoke / CI harness entry (`?slTest=1`).
 *
 * Not part of the production integration path. Keeps `@fnx/sl-engine/testing`
 * and harness mechanics out of `src/main.ts`.
 */

import { gameDefinition } from '../internal/gameDefinition.ts';
import {
  attachBrowserSmokeLifecycle,
  configureBrowserSmokeHarness,
  ensureSmokeCanvasToken,
  installBrowserSmokeHook,
  isBrowserSmokeHookEnabled,
  markSmokeBootStarting,
  markSmokeError,
  markSmokeReady,
  resolveBootConfigForBootstrap,
  resolveDiagnosticsForBootstrap,
  resolveWinPresenterConfigOverridesForBootstrap,
  subscribeBrowserSmokeLayout,
} from '../testing/browserSmokeHarness.ts';
import {
  bootstrapStarterApp,
  getStarterGameHandle,
  setStarterGameHandle,
} from '../main.ts';

export async function startStarterWithSmokeHarness(): Promise<void> {
  configureBrowserSmokeHarness(
    {
      rowsPerReel: gameDefinition.slotConfig.layout.rowsPerReel,
      winPresenterConfigOverrides: gameDefinition.winPresenterConfigOverrides,
      bootConfig: gameDefinition.bootConfig,
    },
    {
      getHandle: getStarterGameHandle,
      setHandle: setStarterGameHandle,
      reboot: () => startStarterWithSmokeHarness(),
    },
  );

  await installBrowserSmokeHook();

  try {
    markSmokeBootStarting();
    await bootstrapStarterApp({
      bootConfig: resolveBootConfigForBootstrap(),
      winPresenterConfigOverrides: resolveWinPresenterConfigOverridesForBootstrap(),
      diagnostics: resolveDiagnosticsForBootstrap(),
      skipInitialRecovery: true,
      onCanvasReady: ensureSmokeCanvasToken,
    });

    const handle = getStarterGameHandle();
    if (handle) {
      attachBrowserSmokeLifecycle(handle);
      subscribeBrowserSmokeLayout(handle);
    }
    markSmokeReady();
  } catch (error) {
    markSmokeError(error);
    if (isBrowserSmokeHookEnabled()) {
      throw error;
    }
  }
}
