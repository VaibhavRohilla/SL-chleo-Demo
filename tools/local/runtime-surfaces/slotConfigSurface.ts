import { fileExists, readTextFile } from '../utils/fs.ts';
import { resolveFromProjectRoot } from '../utils/paths.ts';

export interface SlotConfigIdentity {
  gameId?: string;
  gameName?: string;
  version?: string;
}

/** Best-effort identity fields from authored `src/game/slot.config.ts` (canonical authority). */
export function extractSlotConfigIdentity(projectRoot: string): SlotConfigIdentity {
  const slotConfigPath = resolveFromProjectRoot(projectRoot, 'src/game/slot.config.ts');
  if (!fileExists(slotConfigPath)) return {};

  const content = readTextFile(slotConfigPath);
  const gameId = content.match(/\bgameId\s*:\s*['"]([^'"]+)['"]/)?.[1]?.trim();
  const gameName = content.match(/\bgameName\s*:\s*['"]([^'"]+)['"]/)?.[1]?.trim();
  const version = content.match(/\bversion\s*:\s*['"]([^'"]+)['"]/)?.[1]?.trim();

  return {
    ...(gameId ? { gameId } : {}),
    ...(gameName ? { gameName } : {}),
    ...(version ? { version } : {}),
  };
}

/**
 * Extract spriteKey values from slotConfig.ts.
 * Pattern: spriteKey: 'key' or spriteKey: "key" (single-line string literals only).
 */
export function extractSlotConfigSpriteKeys(projectRoot: string): Set<string> {
  const slotConfigPath = resolveFromProjectRoot(projectRoot, 'src/game/slot.config.ts');
  if (!fileExists(slotConfigPath)) return new Set();

  const content = readTextFile(slotConfigPath);
  const keys = new Set<string>();
  const re = /spriteKey\s*:\s*['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(content)) !== null) {
    const key = match[1]?.trim();
    if (key) keys.add(key);
  }

  return keys;
}

/**
 * Best-effort reel column count from authored `src/game/slot.config.ts` for template tooling
 * (doctor) — must match {@link composeEngineGameDefinition} runtime `reelCount` for per-reel buffer policy.
 */
export function tryReadStarterSlotLayoutReelCount(projectRoot: string): number | undefined {
  const slotConfigPath = resolveFromProjectRoot(projectRoot, 'src/game/slot.config.ts');
  if (!fileExists(slotConfigPath)) return undefined;

  const content = readTextFile(slotConfigPath);
  const layoutIdx = content.indexOf('layout:');
  if (layoutIdx === -1) return undefined;

  const window = content.slice(layoutIdx, layoutIdx + 1600);
  const reelCountMatch = window.match(/\breelCount\s*:\s*(\d+)/);
  if (reelCountMatch) {
    const n = Number(reelCountMatch[1]);
    if (Number.isFinite(n) && n >= 1) return Math.trunc(n);
  }

  const rowsMatch = window.match(/\browsPerReel\s*:\s*\[([^\]]+)\]/);
  if (rowsMatch) {
    const nums = rowsMatch[1]?.match(/\d+/g);
    if (nums && nums.length >= 1) return nums.length;
  }

  return undefined;
}

/** Best-effort win presentation preset from authored `src/game/slot.config.ts` behavior. */
export function tryReadStarterWinPresentationPreset(projectRoot: string): 'classicLine' | 'gravity' {
  const slotConfigPath = resolveFromProjectRoot(projectRoot, 'src/game/slot.config.ts');
  if (!fileExists(slotConfigPath)) return 'classicLine';

  const content = readTextFile(slotConfigPath);
  if (
    content.includes('STOCK_BEHAVIOR_GRAVITY')
    || content.includes("'gravity_board'")
    || content.includes('"gravity_board"')
  ) {
    return 'gravity';
  }
  return 'classicLine';
}
