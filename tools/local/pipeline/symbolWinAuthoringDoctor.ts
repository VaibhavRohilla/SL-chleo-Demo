/**
 * Starter doctor — symbol win authoring diagnostics (Phase 3C.1).
 *
 * Loads `src/internal/gameDefinition.ts`, runs `validateSlotConfig`, then
 * `collectSymbolWinAuthoringDiagnostics` on the validated symbol catalog.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  collectSymbolWinAuthoringDiagnostics,
  validateSlotConfig,
  ConfigError,
} from '@fnx/sl-engine';
import type { SymbolWinAuthoringDiagnostic } from '@fnx/sl-engine';
import { IssueCategory, IssueCodes, type PipelineIssue } from './pipelineTypes.ts';

export function mapSymbolWinAuthoringDiagnosticsToPipelineIssues(
  diagnostics: readonly SymbolWinAuthoringDiagnostic[],
): PipelineIssue[] {
  return diagnostics.map((d) => ({
    code: d.code,
    category: IssueCategory.CONFIG,
    severity: d.severity,
    message: `[symbol-authoring:${d.severity}] ${d.code} ${d.symbolKey}: ${d.message}`,
    file: 'src/game/slot.config.ts',
    context: { symbolKey: d.symbolKey, diagnosticCode: d.code },
  }));
}

/**
 * Validate composed slot config and collect symbol win authoring diagnostics.
 * Intended to run after template surface checks; does not replace `validateTemplateGameConfig`.
 */
export async function runSymbolWinAuthoringDoctorValidation(projectRoot: string): Promise<PipelineIssue[]> {
  const gameDefPath = path.join(projectRoot, 'src/internal/gameDefinition.ts');
  if (!fs.existsSync(gameDefPath)) {
    return [
      {
        code: IssueCodes.PIPELINE_CONFIG_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: 'gameDefinition.ts missing — cannot run symbol win authoring diagnostics',
        file: 'src/internal/gameDefinition.ts',
      },
    ];
  }

  try {
    const mod = await import(pathToFileURL(gameDefPath).href);
    const gd = mod.gameDefinition as { slotConfig?: unknown } | undefined;
    if (!gd?.slotConfig) {
      return [
        {
          code: IssueCodes.CONFIG_INVALID,
          category: IssueCategory.CONFIG,
          severity: 'error',
          message: 'gameDefinition export has no slotConfig — cannot run symbol win authoring diagnostics',
          file: 'src/internal/gameDefinition.ts',
        },
      ];
    }

    const validated = validateSlotConfig(gd.slotConfig);
    const diagnostics = collectSymbolWinAuthoringDiagnostics(validated.symbols);
    return mapSymbolWinAuthoringDiagnosticsToPipelineIssues(diagnostics);
  } catch (e) {
    if (e instanceof ConfigError) {
      return [
        {
          code: IssueCodes.CONFIG_INVALID,
          category: IssueCategory.CONFIG,
          severity: 'error',
          message: `SlotConfig failed validateSlotConfig before symbol win authoring diagnostics: ${e.message} (${e.code})`,
          file: 'src/game/slot.config.ts',
          context: { configErrorCode: e.code, details: e.details },
        },
      ];
    }
    return [
      {
        code: IssueCodes.CONFIG_INVALID,
        category: IssueCategory.CONFIG,
        severity: 'error',
        message: `Failed to load gameDefinition for symbol win authoring diagnostics: ${e instanceof Error ? e.message : String(e)}`,
        file: 'src/internal/gameDefinition.ts',
      },
    ];
  }
}
