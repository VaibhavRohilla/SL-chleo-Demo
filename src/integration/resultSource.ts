/**
 * Starter result source factory — single switch for demo vs backend integration.
 *
 * Default: demo mode (`src/integration/resultSource.demo.ts` → `src/game/DemoResultSource.ts`).
 * Production: set `STARTER_RESULT_SOURCE_MODE` to `'backend'` and configure
 * `createBackendResultSource` in `resultSource.backend.ts`.
 */

import type { ISpinResultSource, SlotConfig } from '@fnx/sl-engine';
import { createBackendResultSource } from './resultSource.backend.ts';
import { createDemoResultSource } from './resultSource.demo.ts';

export type StarterResultSourceMode = 'demo' | 'backend';

/**
 * Switch integration mode here, or replace this module with env-driven wiring
 * (e.g. `import.meta.env.VITE_RESULT_SOURCE`) in your host bundler config.
 */
export const STARTER_RESULT_SOURCE_MODE: StarterResultSourceMode = 'demo';

/** Example backend endpoint — replace before enabling backend mode. */
const BACKEND_SPIN_ENDPOINT = 'https://rgs.example.com/v1/spins';

export function createStarterResultSource(slotConfig: SlotConfig): ISpinResultSource {
  if (STARTER_RESULT_SOURCE_MODE === 'backend') {
    return createBackendResultSource({
      slotConfig,
      endpointUrl: BACKEND_SPIN_ENDPOINT,
    });
  }

  return createDemoResultSource(slotConfig);
}
