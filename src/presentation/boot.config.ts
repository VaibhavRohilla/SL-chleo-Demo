/**
 * Starter Boot Configuration
 *
 * Bundle lists are the TS source of truth. Only manifestUrl, startSceneBundles,
 * and skipStartScreen cross the JSON boundary (shared with tooling).
 *
 * **Loading / start visuals:** Defaults below are merged at runtime with
 * `templateGameConfig.ts` → `composeBootConfig` (`scenes.boot.background` /
 * `scenes.start.background`). Template may set **color** (`{ color: 0x… }`) or **image**
 * (`{ assetKey, fit? }` where `fit` is `cover` | `contain` | `stretch` | `screen-cover`),
 * which maps to engine `BootBackgroundConfig.imageScaleMode`.
 */

import type { BootConfigInput } from '@fnx/sl-engine';
import { starterRuntimeBuildConfig } from '../internal/buildConfigRuntime.ts';
import { en } from '../locales/en.ts';

const runtimeBoot = starterRuntimeBuildConfig.boot;

/** Bundle groups — TS-authoritative. Tooling imports these directly. */
export const BOOT_VISUAL_BUNDLES: readonly string[] = [];
export const POST_TAP_CORE_BUNDLES: readonly string[] = [];
export const FIRST_SPIN_BUNDLES: readonly string[] = [];
export const DEFERRED_BUNDLES: readonly string[] = [];

export const bootConfig: BootConfigInput = {
  manifestUrl: runtimeBoot.manifestUrl,

  bootVisualBundles: [...BOOT_VISUAL_BUNDLES],
  startSceneBundles: runtimeBoot.startSceneBundles,
  postTapCoreBundles: [...POST_TAP_CORE_BUNDLES],
  firstSpinBundles: [...FIRST_SPIN_BUNDLES],
  deferredBundles: [...DEFERRED_BUNDLES],

  skipStartScreen: runtimeBoot.skipStartScreen,

  loading: {
    background: { type: 'image', value: 'Background' },
    loader: {
      type: 'bar',
      bar: {
        widthPct: 0.6,
        height: 8,
        borderRadius: 4,
        offsetX: 0,
        offsetY: 0,
        track: { type: 'graphics', color: 0x000000, alpha: 0.6, offsetX: 0, offsetY: 0, scale: { x: 1, y: 2 }, borderWidth: 1, borderColor: 0xea9511 },
        fill: { type: 'graphics', color: 0xfbe72c, offsetX: 0, offsetY: 0, scale: { x: 1, y: 2 } },
      },
    },
    labels: {
      showPercent: true,
      showStatus: false,
      textColor: 0xfbe72c,
      fontFamily: 'Arial',
      percentFontSize: 20,
      statusFontSize: 20,
    },
  },

  start: {
    background: { type: 'image', value: 'Background' },
    ctaType: 'text',
    ctaText: en['boot.tapToPlay'],
    ctaTextColor: 0xffffff,
    ctaFontFamily: 'Arial',
    ctaFontSize: 28,
    ctaFontWeight: 'bold',
    ctaImageScale: { x: 1, y: 1 },
    ctaPadding: 20,
    ctaPulseAnimation: true,
    requireTap: true,
  },
};
