import type {
  ClassicLineWinPresentationOptions,
  LineStyleRegistryConfig,
  SpinFeelAuthoringConfigOverrides,
} from '@fnx/sl-engine/composition';
import type { ClassicReelBufferPolicy, SpinFeelPresetName } from '@fnx/sl-engine';
import { starterWinOverlayPresentation } from './winOverlay.config.ts';
import { STARTER_WIN_PRESENTATION_TIMING } from './winTiming.config.ts';

export const STARTER_SPIN_FEEL_PRESETS = ['classic', 'premium', 'snappy', 'heavy', 'arcade'] as const satisfies readonly SpinFeelPresetName[];
export type StarterSpinFeelPresetName = (typeof STARTER_SPIN_FEEL_PRESETS)[number];

export type TemplateBackgroundFit = 'cover' | 'contain' | 'stretch' | 'screen-cover';

export type TemplateBackgroundConfig =
  | {
      color: number;
      alpha?: number;
    }
  | {
      assetKey: string;
      fit?: TemplateBackgroundFit;
      alpha?: number;
    };

export type TemplateBootBackgroundConfig =
  | {
      color: number;
    }
  | {
      assetKey: string;
      /** Same vocabulary as slot scene backgrounds (`scenes.slot.background`). */
      fit?: TemplateBackgroundFit;
    };

export interface TemplateViewportConfig {
  width?: number;
  height?: number;
}

export interface TemplateRectConfig {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TemplateBootSceneConfig {
  background?: TemplateBootBackgroundConfig;
}

export interface TemplateStartSceneConfig {
  background?: TemplateBootBackgroundConfig;
}

export interface TemplateSlotFrameConfig {
  assetKey: string;
  enabled?: boolean;
  layer?: 'overlay' | 'game';
  anchor?: 'center' | 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  anchorTarget?: 'reels' | 'viewport';
  offsetX?: number;
  offsetY?: number;
  scaleMode?: 'fit' | 'fill' | 'none';
  fitTarget?: 'viewport' | 'reels';
  reelsPaddingPx?: number;
  scale?: number;
  alpha?: number;
}

export interface TemplateSlotSceneConfig {
  background?: TemplateBackgroundConfig;
  frame?: TemplateSlotFrameConfig;
}

export interface TemplateReelWindowMaskConfig {
  enabled?: boolean;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  padding?: {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
  };
  debug?: boolean;
}

export interface TemplateSymbolLayoutConfig {
  width?: number;
  height?: number;
  /** Vertical pixel gap between symbols in the same reel. */
  gapY?: number;
  /** Horizontal pixel gap between reels. */
  reelGap?: number;
}

export interface TemplateSlotLayoutConfig {
  reelWindow: {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    /**
     * Rectangular reel-local clipping mask. A single mask is broadcast to every reel by the engine.
     */
    mask?: TemplateReelWindowMaskConfig;
  };
  symbols?: TemplateSymbolLayoutConfig;
  /**
   * Classic reel hidden ladder buffer policy (symmetric or per-reel). Omitted → engine default (2 top / 2 bottom).
   * Orientation overrides replace atomically via `layout.portrait` / `layout.landscape` (no deep merge of rows).
   */
  classicReelBufferPolicy?: ClassicReelBufferPolicy;
}

export interface TemplateSlotLayoutOverride {
  viewport?: TemplateViewportConfig;
  reelWindow?: Partial<TemplateSlotLayoutConfig['reelWindow']>;
  symbols?: TemplateSymbolLayoutConfig;
  classicReelBufferPolicy?: ClassicReelBufferPolicy;
  /**
   * Merged shallowly onto `scenes.slot.frame`: set only fields that differ per orientation (e.g. `scale`).
   */
  frame?: Partial<TemplateSlotFrameConfig>;
}

/** Template-owned payline / label theme styling (forwarded as `winPresenterConfigOverrides.lineStyles`). */
export type TemplateWinPresentationLineStyles = LineStyleRegistryConfig;

export interface TemplateGameConfig {
  scenes: {
    boot?: TemplateBootSceneConfig;
    start?: TemplateStartSceneConfig;
    slot: TemplateSlotSceneConfig;
  };
  layout: {
    base: TemplateSlotLayoutConfig;
    portrait?: TemplateSlotLayoutOverride;
    landscape?: TemplateSlotLayoutOverride;
  };
  /**
   * High-level classic-line win presentation intent.
   * Resolved at composition via engine `createClassicLineWinPresentation`.
   * Optional `timing` (step windows per tier id) and `layout` (showPaylines for payline games).
   * For winOverlay games, set `placement` on composition rules — not `layout.textPosition`.
   */
  winPresentationIntent?: ClassicLineWinPresentationOptions;
  /** Optional payline / label theme styling. */
  winPresentationLineStyles?: TemplateWinPresentationLineStyles;
  spinFeel?: {
    /**
     * Supported preset ids: `classic`, `premium`, `snappy`, `heavy`, `arcade`.
     * Custom spinFeel via `overrides` uses the nested authoring API (see docs/reference/REEL_PRESENTATION.md).
     */
    preset: StarterSpinFeelPresetName;
    /**
     * Partial nested authoring merged on top of the preset (same as `bootstrap.spinFeelOverrides`).
     * Use `speed`, `timing`, `startFeel`, `stopFeel`, `turbo`, and optional `audioCues`.
     *
     * Example: `{ stopFeel: { symbolSettle: { mode: 'none' } } }` removes the stock sprite stop bounce.
     */
    overrides?: SpinFeelAuthoringConfigOverrides;
  };
}

export const CLASSIC_PORTRAIT_COMPOSITION = {
  designWidth: 720,
  designHeight: 1280,
  frameRect: {
    x: 40,
    y: 310,
    width: 640,
    height: 424,
  },
  reelWindowRect: {
    x: 60,
    y: 430,
    width: 600,
    height: 384,
  },
  reelMaskRect: {
    x: 60,
    y: 330,
    width: 600,
    height: 384,
  },
  symbolWidth: 112,
  symbolHeight: 124,
  reelGap: 10,
  rowGap: 6,
  hudSafeArea: {
    bottomReservedHeight: 280,
  },
} as const satisfies {
  designWidth: number;
  designHeight: number;
  frameRect: TemplateRectConfig;
  reelWindowRect: TemplateRectConfig;
  reelMaskRect: TemplateRectConfig;
  symbolWidth: number;
  symbolHeight: number;
  reelGap: number;
  rowGap: number;
  hudSafeArea: {
    bottomReservedHeight: number;
  };
};

import { PORTRAIT_FRAME_DISPLAY_SCALE } from './cleopatraViewportFrameLayout.ts';

export { PORTRAIT_FRAME_DISPLAY_SCALE };

const LANDSCAPE_VIEWPORT = { width: 1280, height: 720 } as const;
const PORTRAIT_VIEWPORT = { width: 720, height: 1280 } as const;

/**
 * Layout literals in `templateGameConfig` match:
 * - landscape: `resolveCleopatraViewportFrameLayout(1280, 720, 5, 3, 1.65)` with `CLEOPATRA_SYMBOL_CELL_SCALE`
 * - portrait symbols: `resolveCleopatraViewportFrameLayout(720, 1280, 5, 3, 1.1)` (frame stays at 0.7)
 * Doctor static analysis requires numeric literals in `templateGameConfig` (no spread/property access).
 */

export const templateGameConfig: TemplateGameConfig = {
  scenes: {
    boot: {
      background: { assetKey: 'Background', fit: 'screen-cover' },
    },
    start: {
      background: { assetKey: 'Background', fit: 'screen-cover' },
    },
    slot: {
      background: { assetKey: 'Background', fit: 'screen-cover' },
      frame: {
        assetKey: 'SlotMachine_3x5',
        enabled: true,
        fitTarget: 'viewport',
        layer: 'game',
        anchor: 'center',
        anchorTarget: 'viewport',
        scaleMode: 'fill',
        alpha: 1,
      },
    },
  },

  layout: {
    base: {
      reelWindow: {
        // Landscape symbol grid at 1.65× hole scale — see cleopatraViewportFrameLayout.
        x: 319,
        y: 135,
        width: 642,
        height: 411,
        mask: {
          enabled: true,
          x: 0,
          y: 0,
        },
      },
      symbols: {
        reelGap: 1,
        gapY: 1,
      },
    },
    portrait: {
      viewport: PORTRAIT_VIEWPORT,
      frame: {
        scale: PORTRAIT_FRAME_DISPLAY_SCALE,
      },
      reelWindow: {
        // Symbol grid at 1.1×; frame hole stays at 0.7 — see cleopatraViewportFrameLayout.
        x: 30,
        y: 409,
        width: 660,
        height: 422,
        mask: {
          enabled: true,
          x: 0,
          y: 0,
        },
      },
      symbols: {
        reelGap: 1,
        gapY: 1,
      },
    },
    landscape: {
      viewport: LANDSCAPE_VIEWPORT,
    },
  },

  spinFeel: {
    preset: 'premium',
    overrides: {
      speed: { pxPerSec: 3000 },
      timing: {
        minSpinMs: 1200,
        startDelayMs: [0, 70, 140, 210, 280],
        stopDelayMs: [0, 90, 180, 270, 360],
      },
      startFeel: {
        motion: {
          accelerationEase: 'quadOut',
          accelerationDurationMs: 400,
          anticipation: 'pushUp',
          anticipationReleaseRatio: 0.5,
          anticipationDistanceRatio: 0.5,
          anticipationDurationMs: 400,
        },
      },
      stopFeel: {
        motion: { durationMs: 280 },
        settle: {
          enabled: true,
          ease: 'symbolBounce',
          strength: 0.9,
          symbolHeightRatio: 0.3,
          durationMs: 200,
        },
        symbolSettle: { mode: 'none' },
        completion: {
          postStopHoldMs: 0,
        },
      },
      turbo: {
        stopDelayMs: 40,
        startDelayMs: 120,
        minSpinMs: 700,
        stopMotionDurationMs: 140,
        postStopHoldMs: 12,
      },
    },
  },

  winPresentationIntent: {
    intensity: 'balanced',
    /** Win clips on symbols; per-symbol graphic overlay pulse disabled at compose boundary. */
    symbolFeedback: 'clipWithOverlay',
    lineFeedback: 'payline',
    amountText: 'none',
    winOverlay: starterWinOverlayPresentation,
    timing: STARTER_WIN_PRESENTATION_TIMING,
    layout: {
      showPaylines: true,
    },
  },

  winPresentationLineStyles: {
    default: {
      line: {
        type: 'graphic',
        color: 0xffd700,
        width: 5,
        alpha: 1,
        reveal: {
          mode: 'instant',
          enabled: false,
          durationMs: 280,
        },
        glow: {
          enabled: true,
          color: 0xfff1a8,
          width: 8,
          alpha: 0.55,
        },
      },
      label: {
        enabled: true,
        position: 'start',
        background: {
          type: 'graphic',
          fill: 0x3a1a00,
          alpha: 0.95,
          stroke: 0xffd700,
          strokeWidth: 2,
          radius: 12,
          paddingX: 8,
          paddingY: 5,
        },
        text: {
          enabled: true,
          valueMode: 'lineId',
          fontSize: 15,
          fill: 0xffffff,
          stroke: 0x000000,
          strokeWidth: 2,
        },
      },
    },
    byLineId: {
      '1': {
        line: { color: 0xff3b30 },
        label: {
          enabled: false,
          background: { type: 'graphic', fill: 0xff3b30, stroke: 0xffffff },
          text: { enabled: true, valueMode: 'lineId', fill: 0xffffff },
        },
      },
      '2': {
        line: { color: 0x007aff },
        label: {
          enabled: false,
          background: { type: 'graphic', fill: 0x007aff, stroke: 0xffffff },
          text: { enabled: true, valueMode: 'lineId', fill: 0xffffff },
        },
      },
      '3': {
        line: { color: 0x34c759 },
        label: {
          enabled: false,
          background: { type: 'graphic', fill: 0x34c759, stroke: 0xffffff },
          text: { enabled: true, valueMode: 'lineId', fill: 0xffffff },
        },
      },
      '4': {
        line: { color: 0xffcc00 },
        label: {
          enabled: false,
          background: { type: 'graphic', fill: 0xffcc00, stroke: 0x000000 },
          text: { enabled: true, valueMode: 'lineId', fill: 0x000000, stroke: 0xffffff },
        },
      },
      '5': {
        line: { color: 0xaf52de },
        label: {
          enabled: false,
          background: { type: 'graphic', fill: 0xaf52de, stroke: 0xffffff },
          text: { enabled: true, valueMode: 'lineId', fill: 0xffffff },
        },
      },
    },
  },
};
