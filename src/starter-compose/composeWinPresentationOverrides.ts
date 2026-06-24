import {
  composeWinPresentationIntentToPresenterOverrides,
  isAuthoredWinPresenterOverrides,
  type DeepPartial,
  type ClassicLineWinPresentationOptions,
  type GravityWinPresentationOptions,
  type LineStyleRegistryConfig,
  type WinPresenterFullConfig,
  type WinPresentationPreset,
} from '@fnx/sl-engine/composition';

export { isAuthoredWinPresenterOverrides };

export interface TemplateWinPresentationComposeInput {
  readonly preset: WinPresentationPreset;
  readonly intent?: ClassicLineWinPresentationOptions | GravityWinPresentationOptions;
  readonly lineStyles?: LineStyleRegistryConfig;
}

/**
 * Resolves template win presentation intent at the starter composition boundary.
 * Delegates to the engine-owned compose helper — no local legacy winText forwarding.
 *
 * Suppresses the stock per-symbol graphic overlay pulse (grey/white box on each winning cell).
 * Win clips, paylines, and tier winOverlay timelines remain enabled.
 */
export function composeWinPresenterConfigOverrides(
  input: TemplateWinPresentationComposeInput,
): DeepPartial<WinPresenterFullConfig> | undefined {
  const overrides = composeWinPresentationIntentToPresenterOverrides(input);
  const suppressSymbolGraphicOverlay: DeepPartial<WinPresenterFullConfig> = {
    visualizer: {
      symbolWins: {
        overlay: { enabled: false },
      },
    },
  };

  if (!overrides) {
    return suppressSymbolGraphicOverlay;
  }

  return {
    ...overrides,
    visualizer: {
      ...overrides.visualizer,
      symbolWins: {
        ...overrides.visualizer?.symbolWins,
        overlay: { enabled: false },
      },
    },
  };
}
