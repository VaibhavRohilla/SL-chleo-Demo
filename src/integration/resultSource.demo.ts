/**
 * Demo result source — local development only.
 *
 * Variant-specific implementation lives in `src/game/DemoResultSource.ts`
 * (gravity starters replace that file at generation time).
 *
 * Do not ship this path for real-money play. Wallet, RTP, math, and certified
 * outcomes remain backend/RGS-owned.
 */

export { createDemoResultSource } from '../game/DemoResultSource.ts';
