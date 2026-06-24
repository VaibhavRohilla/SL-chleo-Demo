/**
 * Host recovery persistence example (localStorage).
 *
 * **Not production wallet truth.** The engine recovery bundle is a client handoff
 * artifact so the UI can resume presentation after reload. Backend/RGS ledger and
 * wallet settlement remain authoritative.
 *
 * When to save:
 * - After a spin cycle completes (`SPIN_CYCLE_COMPLETE`) or other stable checkpoint
 * - After meaningful client-only state changes you need to survive refresh
 *
 * When to clear:
 * - After backend confirms round settled / session ended
 * - On logout, game switch, or corrupted snapshot detection
 *
 * What not to store as truth:
 * - Balances, RTP, certified outcomes, or server spin ids without backend reconciliation
 * - Raw backend DTOs without validation through `@fnx/sl-engine/recovery`
 */

import type { GameHandle } from '@fnx/sl-engine';

const STORAGE_KEY = 'sl-engine:starter:client-recovery:v1';

export function loadPersistedClientRecoveryRaw(): unknown | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export async function saveClientRecoveryFromHandle(handle: GameHandle): Promise<void> {
  if (typeof localStorage === 'undefined') return;
  const { createClientRecoveryBundle } = await import('@fnx/sl-engine/recovery');
  const bundle = createClientRecoveryBundle(handle);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bundle));
}

export function clearPersistedClientRecovery(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Optional bootstrap restore payload. Pass to `bootstrap({ initialRecoveryState })`.
 * Validation runs inside the engine boot path — invalid JSON is ignored here so
 * demo starters still boot; production hosts should surface validation errors.
 */
export function loadInitialRecoveryStateForBootstrap(): { client?: unknown } | undefined {
  const client = loadPersistedClientRecoveryRaw();
  if (client == null) return undefined;
  return { client };
}
