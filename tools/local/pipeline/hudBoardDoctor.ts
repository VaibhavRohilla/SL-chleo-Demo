/**
 * Starter doctor — commercial HUD board authoring diagnostics.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  collectHudBoardMultiLocaleDiagnostics,
  createHudBoardLayoutContextFromCommercialMargins,
  validateSlotHudConfig,
  ConfigError,
  HUD_BOARD_DOCTOR_DEFAULT_VIEWPORTS,
  resolveSlotRuntimeShellConfig,
} from '@fnx/sl-engine';
import type { HudBoardLocaleDiagnosticReport, SlotHudConfig } from '@fnx/sl-engine';
import { loadBuildConfig } from '../config/buildConfigLoader.ts';
import { IssueCategory, IssueCodes, type PipelineIssue } from './pipelineTypes.ts';
import { STARTER_HUD_CONFIG_INDEX } from './hudConfigValidate.ts';

interface ManifestAsset {
  readonly key?: string;
  readonly type?: string;
}

interface ManifestShape {
  readonly bundles?: Array<{ readonly assets?: ManifestAsset[] }>;
}

export function mapHudBoardDiagnosticsToPipelineIssues(
  reports: readonly HudBoardLocaleDiagnosticReport[],
): PipelineIssue[] {
  return reports.flatMap((report) =>
    report.diagnostics.map((d) => ({
      code: d.code,
      category: IssueCategory.CONFIG,
      severity: d.severity === 'info' ? 'advisory' : d.severity,
      message: `[hud-board:${report.localeId}:${report.viewportId}:${d.severity}] ${d.code} ${d.path}: ${d.message}${
        d.hint ? ` Hint: ${d.hint}` : ''
      }`,
      file: STARTER_HUD_CONFIG_INDEX,
      context: {
        diagnosticCode: d.code,
        path: d.path,
        elementId: d.elementId,
        localeId: report.localeId,
        viewportId: report.viewportId,
      },
    })),
  );
}

export async function runHudBoardDoctorValidation(projectRoot: string): Promise<PipelineIssue[]> {
  const hudIndexPath = path.join(projectRoot, STARTER_HUD_CONFIG_INDEX);
  if (!fs.existsSync(hudIndexPath)) {
    return [
      {
        code: IssueCodes.HUD_CONFIG_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: `HUD config entry missing: ${STARTER_HUD_CONFIG_INDEX}`,
        file: STARTER_HUD_CONFIG_INDEX,
      },
    ];
  }

  try {
    const mod = (await import(pathToFileURL(hudIndexPath).href)) as {
      runtimeShellConfig?: { hud?: SlotHudConfig };
      hudConfig?: SlotHudConfig;
    };
    const hud = mod.runtimeShellConfig?.hud ?? mod.hudConfig;
    if (hud === undefined) {
      return [
        {
          code: IssueCodes.HUD_CONFIG_INVALID,
          category: IssueCategory.CONFIG,
          severity: 'error',
          message: `${STARTER_HUD_CONFIG_INDEX} must export runtimeShellConfig.hud or hudConfig`,
          file: STARTER_HUD_CONFIG_INDEX,
        },
      ];
    }

    const result = validateSlotHudConfig(hud);
    if (!result.ok) {
      return result.issues.map((issue) => ({
        code: IssueCodes.HUD_CONFIG_INVALID,
        category: IssueCategory.CONFIG,
        severity: 'error',
        message: `HUD config invalid before HUD board diagnostics: ${issue.path}: ${issue.message}`,
        file: STARTER_HUD_CONFIG_INDEX,
        context: { validationCode: issue.code, path: issue.path },
      }));
    }

    const board = hud.commercial?.board;
    if (board === undefined || board.enabled !== true) return [];

    const catalog = collectHudBoardStaticCatalog(projectRoot);
    const resolvedHud = resolveSlotRuntimeShellConfig({ hud }).hud;
    const viewports = HUD_BOARD_DOCTOR_DEFAULT_VIEWPORTS.map((viewportCase) => ({
      ...viewportCase,
      layoutContext: createHudBoardLayoutContextFromCommercialMargins({
        viewport: viewportCase.viewport,
        resolvedShell: resolvedHud.commercial,
        layoutConfig: resolvedHud.commercial?.layout,
      }),
    }));
    const boardDiagnostics = collectHudBoardMultiLocaleDiagnostics({
      board,
      viewports,
      strict: hud.commercial?.strict === true,
      ...catalog,
    });
    return mapHudBoardDiagnosticsToPipelineIssues(boardDiagnostics.reports);
  } catch (e) {
    if (e instanceof ConfigError) {
      return [
        {
          code: IssueCodes.CONFIG_INVALID,
          category: IssueCategory.CONFIG,
          severity: 'error',
          message: `HUD config failed validateSlotHudConfig: ${e.message} (${e.code})`,
          file: STARTER_HUD_CONFIG_INDEX,
        },
      ];
    }
    return [
      {
        code: IssueCodes.CONFIG_INVALID,
        category: IssueCategory.CONFIG,
        severity: 'error',
        message: `Failed HUD board diagnostics: ${e instanceof Error ? e.message : String(e)}`,
        file: STARTER_HUD_CONFIG_INDEX,
      },
    ];
  }
}

function collectHudBoardStaticCatalog(projectRoot: string): {
  readonly knownTextureKeys?: ReadonlySet<string>;
  readonly locales: readonly [{ readonly localeId: 'en'; readonly entries: Readonly<Record<string, string>> }];
} {
  const { config } = loadBuildConfig(projectRoot);
  const manifestPath = path.join(projectRoot, config.assets.manifestPath);
  const knownTextureKeys = new Set<string>();

  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as ManifestShape;
      for (const bundle of manifest.bundles ?? []) {
        for (const asset of bundle.assets ?? []) {
          if (asset.key && asset.type === 'texture') knownTextureKeys.add(asset.key);
        }
      }
    } catch {
      // manifest parse failure handled by manifest validation
    }
  }

  const entries = collectStarterLocaleEntries(projectRoot);

  return {
    ...(knownTextureKeys.size > 0 ? { knownTextureKeys } : {}),
    locales: [{ localeId: 'en', entries }],
  };
}

function collectStarterLocaleEntries(projectRoot: string): Readonly<Record<string, string>> {
  const localePath = path.join(projectRoot, 'src/locales/en.ts');
  const entries: Record<string, string> = {};
  if (!fs.existsSync(localePath)) return entries;

  const source = fs.readFileSync(localePath, 'utf-8');
  for (const match of source.matchAll(/['"]([^'"]+)['"]\s*:\s*['"]([^'"]*)['"]/g)) {
    if (match[1] !== undefined && match[2] !== undefined) entries[match[1]] = match[2];
  }
  return entries;
}
