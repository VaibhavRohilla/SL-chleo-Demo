/**
 * Starter doctor — win presentation timing must fit overlay rule durations.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  calculateWinOverlayRuleDuration,
  resolveWinOverlayCompositionRule,
} from '@fnx/sl-engine/composition';
import { IssueCategory, IssueCodes, type PipelineIssue } from './pipelineTypes.ts';
import {
  STARTER_WIN_OVERLAY_COUNT_MS,
  STARTER_WIN_OVERLAY_ENTRANCE_MS,
  STARTER_WIN_PRESENTATION_TIMING,
} from '../../../src/presentation/winTiming.config.ts';
import { starterWinOverlayPresentation } from '../../../src/presentation/winOverlay.config.ts';

const TEMPLATE_CONFIG_FILE = 'src/presentation/template.config.ts';

const PROOF_TIERS = [
  { tierId: 'normal', stepMs: STARTER_WIN_PRESENTATION_TIMING.defaultStepTiming.individualWinDurationMs },
  { tierId: 'good', stepMs: STARTER_WIN_PRESENTATION_TIMING.tierStepTiming.good.individualWinDurationMs },
  { tierId: 'big', stepMs: STARTER_WIN_PRESENTATION_TIMING.tierStepTiming.big.individualWinDurationMs },
  { tierId: 'mega', stepMs: STARTER_WIN_PRESENTATION_TIMING.tierStepTiming.mega.individualWinDurationMs },
  { tierId: 'epic', stepMs: STARTER_WIN_PRESENTATION_TIMING.tierStepTiming.epic.individualWinDurationMs },
] as const;

function addIssue(
  issues: PipelineIssue[],
  message: string,
  field: string,
): void {
  issues.push({
    code: IssueCodes.CONFIG_INVALID,
    category: IssueCategory.CONFIG,
    severity: 'error',
    message,
    file: TEMPLATE_CONFIG_FILE,
    context: { field },
  });
}

export async function runStarterWinPresentationTimingDoctorValidation(
  projectRoot: string,
): Promise<PipelineIssue[]> {
  const issues: PipelineIssue[] = [];
  const templatePath = path.join(projectRoot, TEMPLATE_CONFIG_FILE);
  if (!fs.existsSync(templatePath)) {
    return [
      {
        code: IssueCodes.CONFIG_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: `Template config missing: ${TEMPLATE_CONFIG_FILE}`,
        file: TEMPLATE_CONFIG_FILE,
      },
    ];
  }

  try {
    const mod = (await import(pathToFileURL(templatePath).href)) as {
      templateGameConfig?: { winPresentationIntent?: { timing?: unknown } };
    };
    const timing = mod.templateGameConfig?.winPresentationIntent?.timing;
    if (timing === undefined) {
      addIssue(issues, 'templateGameConfig.winPresentationIntent.timing is required.', 'winPresentationIntent.timing');
      return issues;
    }

    if (JSON.stringify(timing) !== JSON.stringify(STARTER_WIN_PRESENTATION_TIMING)) {
      addIssue(
        issues,
        'winPresentationIntent.timing must match STARTER_WIN_PRESENTATION_TIMING from starterWinPresentationTiming.ts.',
        'winPresentationIntent.timing',
      );
    }

    for (const { tierId, stepMs } of PROOF_TIERS) {
      const rule = resolveWinOverlayCompositionRule(starterWinOverlayPresentation, {
        tierId,
        stepKind: 'group',
      });
      if (!rule) {
        addIssue(issues, `Missing winOverlay rule for tier "${tierId}".`, `winPresentationIntent.winOverlay.byTier.${tierId}`);
        continue;
      }
      const overlayMs = calculateWinOverlayRuleDuration(rule);
      const minimumMs = STARTER_WIN_OVERLAY_ENTRANCE_MS + STARTER_WIN_OVERLAY_COUNT_MS[tierId as keyof typeof STARTER_WIN_OVERLAY_COUNT_MS];
      if (overlayMs > stepMs) {
        addIssue(
          issues,
          `Tier "${tierId}" step window ${String(stepMs)}ms is shorter than overlay duration ${String(overlayMs)}ms (entrance ${String(STARTER_WIN_OVERLAY_ENTRANCE_MS)} + count ${String(STARTER_WIN_OVERLAY_COUNT_MS[tierId as keyof typeof STARTER_WIN_OVERLAY_COUNT_MS])}).`,
          `winPresentationIntent.timing.tierStepTiming.${tierId}`,
        );
      }
      if (minimumMs > stepMs) {
        addIssue(
          issues,
          `Tier "${tierId}" step window ${String(stepMs)}ms is shorter than minimum authored timeline ${String(minimumMs)}ms.`,
          `winPresentationIntent.timing.tierStepTiming.${tierId}`,
        );
      }
    }
  } catch (error) {
    addIssue(
      issues,
      `Failed win presentation timing diagnostics: ${error instanceof Error ? error.message : String(error)}`,
      'winPresentationIntent',
    );
  }

  return issues;
}
