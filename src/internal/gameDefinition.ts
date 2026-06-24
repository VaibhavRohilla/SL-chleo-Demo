import { featureConfig } from '../game/features.config.ts';
import { slotConfig } from '../game/slot.config.ts';
import { createStarterResultSource } from '../integration/resultSource.ts';
import { audioProfile } from '../presentation/audio.config.ts';
import { bootConfig } from '../presentation/boot.config.ts';
import { templateGameConfig } from '../presentation/template.config.ts';
import { starterRuntimeBuildConfig } from './buildConfigRuntime.ts';
import { composeEngineGameDefinition, type StarterGameDefinition } from './composeEngineGameDefinition.ts';

/**
 * Canonical starter composition root — classic reels baseline.
 * Variant is selected at generation time by the CLI, not at runtime.
 */
export const gameDefinition: StarterGameDefinition = composeEngineGameDefinition(templateGameConfig, {
  slotConfig,
  bootConfig,
  fallbackSpinFeelPreset: starterRuntimeBuildConfig.spinFeelPreset,
  audioConfig: audioProfile,
  featureConfig,
  createResultSource: () => createStarterResultSource(slotConfig),
  canvasClearColorFromBuild: starterRuntimeBuildConfig.display.canvasClearColorFromBuild,
});
