import type { WinPresentationTimingIntent } from '@fnx/sl-engine/composition';

/** Win overlay entrance animation — must match `starterWinOverlayPresentation` timeline. */
export const STARTER_WIN_OVERLAY_ENTRANCE_MS = 220 as const;

/**
 * Per-tier count-up durations in `starterWinOverlayPresentation`.
 * Step windows in `STARTER_WIN_PRESENTATION_TIMING` must fit entrance + count-up per tier.
 */
export const STARTER_WIN_OVERLAY_COUNT_MS = {
  normal: 2000,
  good: 4200,
  big: 7000,
  mega: 10400,
  epic: 13700,
} as const;

/** Single source of truth for classic + gravity starter win step choreography windows. */
export const STARTER_WIN_PRESENTATION_TIMING = {
  defaultStepTiming: {
    individualWinDurationMs: 5300,
    allWinsDurationMs: 5500,
    betweenStepsDelayMs: 100,
  },
  tierStepTiming: {
    good: {
      individualWinDurationMs: 7500,
      allWinsDurationMs: 7600,
      betweenStepsDelayMs: 100,
    },
    big: {
      individualWinDurationMs: 10300,
      allWinsDurationMs: 10500,
      betweenStepsDelayMs: 125,
    },
    mega: {
      individualWinDurationMs: 13700,
      allWinsDurationMs: 14000,
      betweenStepsDelayMs: 160,
    },
    epic: {
      individualWinDurationMs: 17000,
      allWinsDurationMs: 17500,
      betweenStepsDelayMs: 200,
    },
  },
} as const satisfies WinPresentationTimingIntent;
