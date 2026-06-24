import type { SlotConfig } from '@fnx/sl-engine';

/** True when the starter browser smoke harness is active (`?slTest=1`). */
export function isBrowserSmokeTestMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('slTest') === '1';
}

export function nextDemoSpinUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Build a column-major grid from reel strips for deterministic demo outcomes. */
export function buildDemoGridFromStrips(
  slotConfig: SlotConfig,
  spinCounter: number,
  seedOffset: number,
): number[][] {
  const reelCount = slotConfig.layout.reelCount;
  const rowsPerReel = slotConfig.layout.rowsPerReel;
  const grid: number[][] = [];

  for (let reelIndex = 0; reelIndex < reelCount; reelIndex++) {
    const rows = rowsPerReel[reelIndex] ?? 3;
    const strip = slotConfig.reels.strips[reelIndex];
    if (!strip || strip.length === 0) {
      grid.push(Array.from({ length: rows }, () => 0));
      continue;
    }

    const startPos = (spinCounter * (reelIndex + 1) * (7 + seedOffset)) % strip.length;
    const col: number[] = [];
    for (let row = 0; row < rows; row++) {
      col.push(strip[(startPos + row) % strip.length] ?? 0);
    }
    grid.push(col);
  }

  return grid;
}
