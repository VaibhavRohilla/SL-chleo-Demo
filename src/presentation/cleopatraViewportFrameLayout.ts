/**
 * Cleopatra SlotMachine_3x5 frame layout — viewport-fill authoring model.
 *
 * Frame covers the design viewport (`fitTarget: viewport`, `scaleMode: fill`).
 * Reel window + symbol cell sizes are derived from the inner hole baked into the frame art
 * so symbols scale with the frame on every orientation and resolution.
 */

/** `assets/SlotMachine_3x5.webp` pixel size. */
export const CLEOPATRA_FRAME_TEXTURE = {
  width: 1928,
  height: 1250,
} as const;

/**
 * Inner reel aperture in frame texture space (px).
 * Calibrated from portrait design viewport 720×1280 + classic reel window alignment.
 */
export const CLEOPATRA_FRAME_HOLE_IN_TEXTURE = {
  x: 671,
  y: 420,
  width: 586,
  height: 375,
} as const;

/** >1 enlarges symbol cells by tightening reel/row gaps inside the frame hole. */
export const CLEOPATRA_SYMBOL_CELL_SCALE = 8;

/** Portrait frame renders at 70% of viewport-fill size (30% reduction). */
export const PORTRAIT_FRAME_DISPLAY_SCALE = 0.7;

/**
 * Portrait symbol grid scale — larger than {@link PORTRAIT_FRAME_DISPLAY_SCALE} so symbols stay
 * readable after the frame shrink (symbols may extend slightly into the frame bezel).
 */
export const PORTRAIT_SYMBOL_LAYOUT_DISPLAY_SCALE = 1.4;

/**
 * Landscape symbol grid scale — landscape viewport-fill is ~0.65× vs portrait ~1.02×, so boost
 * the reel window so symbol cells stay visually comparable to portrait.
 */
export const LANDSCAPE_SYMBOL_LAYOUT_DISPLAY_SCALE = 1.65;

export interface CleopatraViewportFrameLayout {
  reelWindow: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  symbols: {
    width: number;
    height: number;
    reelGap: number;
    gapY: number;
  };
}

export function resolveCleopatraFrameFillScale(viewportWidth: number, viewportHeight: number): number {
  return Math.max(
    viewportWidth / CLEOPATRA_FRAME_TEXTURE.width,
    viewportHeight / CLEOPATRA_FRAME_TEXTURE.height,
  );
}

export function resolveCleopatraPortraitFrameSpriteScale(
  viewportWidth: number,
  viewportHeight: number,
  displayScale: number = PORTRAIT_FRAME_DISPLAY_SCALE,
): number {
  return resolveCleopatraFrameFillScale(viewportWidth, viewportHeight) * displayScale;
}

export function resolveCleopatraViewportFrameLayout(
  viewportWidth: number,
  viewportHeight: number,
  reelCount = 5,
  visibleRows = 3,
  displayScale = 1,
): CleopatraViewportFrameLayout {
  const scale = resolveCleopatraFrameFillScale(viewportWidth, viewportHeight) * displayScale;
  const scaledFrameWidth = CLEOPATRA_FRAME_TEXTURE.width * scale;
  const scaledFrameHeight = CLEOPATRA_FRAME_TEXTURE.height * scale;
  const frameLeft = viewportWidth / 2 - scaledFrameWidth / 2;
  const frameTop = viewportHeight / 2 - scaledFrameHeight / 2;

  const reelWindow = {
    x: Math.round(frameLeft + CLEOPATRA_FRAME_HOLE_IN_TEXTURE.x * scale),
    y: Math.round(frameTop + CLEOPATRA_FRAME_HOLE_IN_TEXTURE.y * scale),
    width: Math.round(CLEOPATRA_FRAME_HOLE_IN_TEXTURE.width * scale),
    height: Math.round(CLEOPATRA_FRAME_HOLE_IN_TEXTURE.height * scale),
  };

  const reelGap = Math.max(0, Math.round(8 / CLEOPATRA_SYMBOL_CELL_SCALE));
  const gapY = Math.max(0, Math.round(6 / CLEOPATRA_SYMBOL_CELL_SCALE));
  const symbolWidth = Math.floor((reelWindow.width - (reelCount - 1) * reelGap) / reelCount);
  const symbolHeight = Math.floor((reelWindow.height - (visibleRows - 1) * gapY) / visibleRows);

  return {
    reelWindow,
    symbols: {
      width: symbolWidth,
      height: symbolHeight,
      reelGap,
      gapY,
    },
  };
}
