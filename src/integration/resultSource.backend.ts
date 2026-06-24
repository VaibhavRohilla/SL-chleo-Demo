/**
 * Backend / RGS result source adapter stub.
 *
 * Replace the TODO sections with your host transport (HTTP, WebSocket, RGS SDK).
 * This file is the production integration seam — not `src/game/DemoResultSource.ts`.
 *
 * Host owns:
 * - Outcome authority (RNG, math, RTP, feature triggers)
 * - Wallet debit/credit and idempotency / duplicate-spin policy
 * - Retry, timeout, and session re-auth
 *
 * Frontend owns:
 * - Presenting a validated `SpinOutcome` from `getSpinResult`
 * - Spin lifecycle after the outcome is admitted
 */

import type { ISpinResultSource, OutcomeValidationContext, SpinOutcome, SpinRequest, SlotConfig } from '@fnx/sl-engine';
import { validateOutcome, validateSlotConfig } from '@fnx/sl-engine';

export interface BackendResultSourceOptions {
  slotConfig: SlotConfig;
  /**
   * Base URL for your RGS spin endpoint, e.g. `https://rgs.example.com/v1/spins`.
   * Host wiring — not used until you implement `fetchSpinOutcomeFromBackend`.
   */
  endpointUrl: string;
  /**
   * Host session / player token forwarded on each spin request.
   * Never embed secrets in client bundles for production.
   */
  getAuthHeaders?: () => Record<string, string> | Promise<Record<string, string>>;
}

function createOutcomeValidationContext(slotConfig: SlotConfig): OutcomeValidationContext {
  const validatedConfig = validateSlotConfig(slotConfig);
  return {
    slotShape: validatedConfig.slotShape,
    behavior: validatedConfig.behavior,
    evaluationMode: validatedConfig.evaluationMode,
    paylines: validatedConfig.paylines,
    scatter: validatedConfig.scatter,
  };
}

/**
 * Map backend DTO → engine `SpinOutcome`, then validate before returning.
 * Validation uses the same stock policy as runtime recovery admission.
 */
async function mapAndValidateBackendDto(
  slotConfig: SlotConfig,
  dto: unknown,
): Promise<SpinOutcome> {
  const validationContext = createOutcomeValidationContext(slotConfig);
  // TODO: Replace `dto as SpinOutcome` with explicit field mapping from your RGS contract.
  const outcome = dto as SpinOutcome;
  return validateOutcome(outcome, validationContext);
}

/**
 * Call your backend/RGS and return a validated outcome.
 *
 * Duplicate-spin / retry policy belongs to host transport:
 * - Use idempotency keys (spin request id) on the server
 * - On network failure, either retry the same idempotent request or surface error to the player
 * - Do not silently re-roll math client-side
 */
async function fetchSpinOutcomeFromBackend(
  options: BackendResultSourceOptions,
  request: SpinRequest,
): Promise<SpinOutcome> {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.getAuthHeaders ? await options.getAuthHeaders() : {}),
  };

  // TODO: Wire your transport. Example shape only:
  const response = await fetch(options.endpointUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      gameId: options.slotConfig.gameId,
      bet: request.bet,
      // fastPlayEnabled: request.fastPlayEnabled,
      // spinId / idempotencyKey: host-generated per round
    }),
  });

  if (!response.ok) {
    throw new Error(`Backend spin failed: HTTP ${response.status}`);
  }

  const dto: unknown = await response.json();
  return mapAndValidateBackendDto(options.slotConfig, dto);
}

export function createBackendResultSource(options: BackendResultSourceOptions): ISpinResultSource {
  return {
    async getSpinResult(request: SpinRequest): Promise<SpinOutcome> {
      return fetchSpinOutcomeFromBackend(options, request);
    },

    async isAvailable(): Promise<boolean> {
      // TODO: Optional health/session probe against your RGS.
      return true;
    },
  };
}
