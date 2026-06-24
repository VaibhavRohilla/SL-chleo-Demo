/**
 * Cleopatra symbol intent — doctor validation contract for symbol ids and asset keys.
 *
 * **Do not treat this as separate game truth.** `src/game/slot.config.ts` is the authority
 * for symbol ids, paytable, and `spriteKey` values. Keep this file aligned with
 * `slotConfig.symbols` after every reskin. Doctor validates the contract via
 * `src/internal/templateIntent.ts`.
 */

import { defineSlotSymbols } from '@fnx/sl-engine/composition';

const CLEOPATRA_IDLE_ANIMATIONS = {
  idle: 'idle',
  winStart: 'idle',
  winEnd: 'idle',
} as const;

export const slotSymbolsIntent = defineSlotSymbols([
  { id: '0', assetKey: 'Symbols/10', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '1', assetKey: 'Symbols/J', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '2', assetKey: 'Symbols/Q', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '3', assetKey: 'Symbols/k', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '4', assetKey: 'Symbols/A', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '5', assetKey: 'Symbols/Ankh', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '6', assetKey: 'Symbols/Eye', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '7', assetKey: 'Symbols/Lotus', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '8', assetKey: 'Symbols/Shen', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '9', assetKey: 'Symbols/Wick', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '10', assetKey: 'Symbols/Wild', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '11', assetKey: 'Symbols/Scatter', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '12', assetKey: 'Symbols/Bonus', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '13', assetKey: 'Symbols/FreeSpin', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
  { id: '14', assetKey: 'Symbols/Jackpot', displayType: 'animatedSprite', animations: CLEOPATRA_IDLE_ANIMATIONS },
]);
