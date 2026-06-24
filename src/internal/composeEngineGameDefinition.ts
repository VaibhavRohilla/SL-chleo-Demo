import type { TemplateGameConfig } from '../presentation/template.config.ts';
import {
  composeStarterEngineGameDefinition,
  type ComposeEngineGameDefinitionInputs,
  type StarterComposeTemplateGameConfig,
  type StarterGameDefinition,
} from '../starter-compose/composeStarterEngineGameDefinition.ts';

export type { ComposeEngineGameDefinitionInputs, StarterGameDefinition } from '../starter-compose/composeStarterEngineGameDefinition.ts';
export { isAuthoredWinPresenterOverrides } from '../starter-compose/composeWinPresentationOverrides.ts';

export function composeEngineGameDefinition(
  templateConfig: TemplateGameConfig,
  inputs: ComposeEngineGameDefinitionInputs,
): StarterGameDefinition {
  return composeStarterEngineGameDefinition(templateConfig as StarterComposeTemplateGameConfig, inputs, {
    winPresentationPreset: 'classicLine',
    enableGravityFeel: false,
  });
}
