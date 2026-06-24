/**
 * Cleopatra asset manifest intent — authoring source of truth for asset keys, paths, and bundles.
 *
 * Runtime `assets/manifest.json` is generated from on-disk assets (`pnpm assets`); doctor
 * drift-checks against this intent via `src/internal/templateIntent.ts`.
 *
 * Reskin workflow: add/replace files in `assets/` → update keys here → run `pnpm assets` →
 * run `pnpm run doctor`.
 */

import { defineSlotAssetManifest } from '@fnx/sl-engine/composition';

/** Cleopatra SFX manifest entries — sole authoring source for audio keys and paths. */
const CLEOPATRA_SFX_MANIFEST_ASSETS = [
  { key: 'sfx_spin_start', path: 'sfx_spin_start.wav', tags: ['audio', 'sfx', 'spin'] as const },
  { key: 'sfx_reel_stop_a', path: 'sfx_reel_stop_a.wav', tags: ['audio', 'sfx', 'reel'] as const },
  { key: 'sfx_reel_stop_b', path: 'sfx_reel_stop_b.wav', tags: ['audio', 'sfx', 'reel'] as const },
  { key: 'sfx_win_small', path: 'sfx_win_small.wav', tags: ['audio', 'sfx', 'win'] as const },
  { key: 'sfx_win_medium', path: 'sfx_win_medium.wav', tags: ['audio', 'sfx', 'win'] as const },
  { key: 'sfx_win_big', path: 'sfx_win_big.wav', tags: ['audio', 'sfx', 'win'] as const },
  { key: 'sfx_win_mega', path: 'sfx_win_mega.wav', tags: ['audio', 'sfx', 'win'] as const },
] as const;

const CLEOPATRA_SFX_MANIFEST_ASSET_KEYS = CLEOPATRA_SFX_MANIFEST_ASSETS.map((entry) => entry.key);

const MAIN_BUNDLE_ASSET_KEYS = [
  'Background',
  'CoinSheet',
  'Fire/Fire',
  'PayLines',
  ...CLEOPATRA_SFX_MANIFEST_ASSET_KEYS,
  'SlotMachine_3x5',
  'Symbols/10',
  'Symbols/A',
  'Symbols/Ankh',
  'Symbols/Bonus',
  'Symbols/Eye',
  'Symbols/FreeSpin',
  'Symbols/J',
  'Symbols/Jackpot',
  'Symbols/k',
  'Symbols/Lotus',
  'Symbols/Q',
  'Symbols/Scatter',
  'Symbols/Shen',
  'Symbols/Wick',
  'Symbols/Wild',
  'Vase',
  'ViewButtons/viewbuttons',
] as const;

export const assetManifestIntent = defineSlotAssetManifest({
  assets: [
    { key: 'Background', type: 'image', path: 'Background.webp', tags: ['scene'] },
    { key: 'CoinSheet', type: 'image', path: 'CoinSheet.webp', tags: ['fx'] },
    { key: 'Fire/Fire', type: 'spritesheet', path: 'Fire/Fire.json', tags: ['fx'] },
    { key: 'PayLines', type: 'image', path: 'PayLines.webp', tags: ['payline'] },
    ...CLEOPATRA_SFX_MANIFEST_ASSETS.map((entry) => ({
      key: entry.key,
      type: 'audio' as const,
      path: entry.path,
      tags: [...entry.tags],
    })),
    { key: 'SlotMachine_3x5', type: 'image', path: 'SlotMachine_3x5.webp', tags: ['frame'] },
    { key: 'Symbols/10', type: 'spritesheet', path: 'Symbols/10.json', tags: ['symbol'], metadata: { symbolId: '0' } },
    { key: 'Symbols/J', type: 'spritesheet', path: 'Symbols/J.json', tags: ['symbol'], metadata: { symbolId: '1' } },
    { key: 'Symbols/Q', type: 'spritesheet', path: 'Symbols/Q.json', tags: ['symbol'], metadata: { symbolId: '2' } },
    { key: 'Symbols/k', type: 'spritesheet', path: 'Symbols/k.json', tags: ['symbol'], metadata: { symbolId: '3' } },
    { key: 'Symbols/A', type: 'spritesheet', path: 'Symbols/A.json', tags: ['symbol'], metadata: { symbolId: '4' } },
    { key: 'Symbols/Ankh', type: 'spritesheet', path: 'Symbols/Ankh.json', tags: ['symbol'], metadata: { symbolId: '5' } },
    { key: 'Symbols/Eye', type: 'spritesheet', path: 'Symbols/Eye.json', tags: ['symbol'], metadata: { symbolId: '6' } },
    { key: 'Symbols/Lotus', type: 'spritesheet', path: 'Symbols/Lotus.json', tags: ['symbol'], metadata: { symbolId: '7' } },
    { key: 'Symbols/Shen', type: 'spritesheet', path: 'Symbols/Shen.json', tags: ['symbol'], metadata: { symbolId: '8' } },
    { key: 'Symbols/Wick', type: 'spritesheet', path: 'Symbols/Wick.json', tags: ['symbol'], metadata: { symbolId: '9' } },
    { key: 'Symbols/Wild', type: 'spritesheet', path: 'Symbols/Wild.json', tags: ['symbol'], metadata: { symbolId: '10' } },
    { key: 'Symbols/Scatter', type: 'spritesheet', path: 'Symbols/Scatter.json', tags: ['symbol'], metadata: { symbolId: '11' } },
    { key: 'Symbols/Bonus', type: 'spritesheet', path: 'Symbols/Bonus.json', tags: ['symbol'], metadata: { symbolId: '12' } },
    { key: 'Symbols/FreeSpin', type: 'spritesheet', path: 'Symbols/FreeSpin.json', tags: ['symbol'], metadata: { symbolId: '13' } },
    { key: 'Symbols/Jackpot', type: 'spritesheet', path: 'Symbols/Jackpot.json', tags: ['symbol'], metadata: { symbolId: '14' } },
    { key: 'Vase', type: 'image', path: 'Vase.webp', tags: ['scene'] },
    { key: 'ViewButtons/viewbuttons', type: 'spritesheet', path: 'ViewButtons/viewbuttons.json', tags: ['hud'] },
  ],
  bundles: [
    {
      id: 'main',
      preload: true,
      assets: [...MAIN_BUNDLE_ASSET_KEYS],
    },
  ],
});
