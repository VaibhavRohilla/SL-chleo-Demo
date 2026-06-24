import { defineSlotTemplateIntent } from '@fnx/sl-engine/composition';

import { assetManifestIntent } from '../game/assets.intent.ts';
import { slotSymbolsIntent } from '../game/symbols.intent.ts';

/** Combined starter template intent surface validated by doctor via `validateSlotTemplateIntent`. */
export const starterTemplateIntent = defineSlotTemplateIntent({
  assets: assetManifestIntent,
  symbols: slotSymbolsIntent,
});
