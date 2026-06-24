/**
 * Template intent validation — delegates asset/symbol contracts to engine intent APIs.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  collectManifestAssetKeySet,
  validateSlotTemplateIntent,
  type SlotTemplateIntentValidationIssue,
} from '@fnx/sl-engine/composition';
import { loadBuildConfig } from '../config/buildConfigLoader.ts';
import { extractSlotConfigSpriteKeys } from '../runtime-surfaces/slotConfigSurface.ts';
import {
  type PipelineIssue,
  IssueCategory,
  IssueCodes,
  createReport,
} from './pipelineTypes.ts';

const ASSET_MANIFEST_INTENT_FILE = 'src/game/assets.intent.ts';
const SLOT_SYMBOLS_INTENT_FILE = 'src/game/symbols.intent.ts';
const TEMPLATE_INTENT_FILE = 'src/internal/templateIntent.ts';

function mapIntentIssue(issue: SlotTemplateIntentValidationIssue): PipelineIssue {
  const pathPrefix = issue.path.split('.')[0] ?? issue.path;
  const file =
    pathPrefix === 'assets' || pathPrefix === 'bundles'
      ? ASSET_MANIFEST_INTENT_FILE
      : pathPrefix === 'symbols' || issue.path.startsWith('symbols[')
        ? SLOT_SYMBOLS_INTENT_FILE
        : TEMPLATE_INTENT_FILE;

  return {
    code: issue.code,
    category: IssueCategory.CONFIG,
    severity: issue.severity,
    message: issue.message,
    file,
    context: { path: issue.path },
  };
}

function readRuntimeManifestKeys(manifestPath: string): Set<string> {
  if (!fs.existsSync(manifestPath)) return new Set();
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as {
      bundles?: Array<{ assets?: Array<{ key?: string }> }>;
    };
    const keys = new Set<string>();
    for (const bundle of manifest.bundles ?? []) {
      for (const asset of bundle.assets ?? []) {
        if (typeof asset.key === 'string' && asset.key.length > 0) {
          keys.add(asset.key);
        }
      }
    }
    return keys;
  } catch {
    return new Set();
  }
}

export async function validateStarterTemplateIntent(projectRoot: string): Promise<PipelineIssue[]> {
  const issues: PipelineIssue[] = [];
  const templateIntentPath = path.join(projectRoot, TEMPLATE_INTENT_FILE);

  if (!fs.existsSync(templateIntentPath)) {
    issues.push({
      code: IssueCodes.CONFIG_MISSING,
      category: IssueCategory.CONFIG,
      severity: 'error',
      message: `${TEMPLATE_INTENT_FILE} is missing — restore starter template intent authoring.`,
      file: TEMPLATE_INTENT_FILE,
    });
    return issues;
  }

  let starterTemplateIntent: Parameters<typeof validateSlotTemplateIntent>[0];
  try {
    const mod = await import(pathToFileURL(templateIntentPath).href);
    starterTemplateIntent = mod.starterTemplateIntent;
    if (starterTemplateIntent == null) {
      issues.push({
        code: IssueCodes.CONFIG_INVALID,
        category: IssueCategory.CONFIG,
        severity: 'error',
        message: `${TEMPLATE_INTENT_FILE} must export starterTemplateIntent.`,
        file: TEMPLATE_INTENT_FILE,
      });
      return issues;
    }
  } catch (error) {
    issues.push({
      code: IssueCodes.CONFIG_INVALID,
      category: IssueCategory.CONFIG,
      severity: 'error',
      message: `Failed to load ${TEMPLATE_INTENT_FILE}: ${error instanceof Error ? error.message : String(error)}`,
      file: TEMPLATE_INTENT_FILE,
    });
    return issues;
  }

  const intentResult = validateSlotTemplateIntent(starterTemplateIntent);
  issues.push(...intentResult.errors.map(mapIntentIssue));
  issues.push(...intentResult.warnings.map(mapIntentIssue));

  const intentAssetKeys = collectManifestAssetKeySet(starterTemplateIntent.assets ?? { assets: [] });
  const slotSpriteKeys = extractSlotConfigSpriteKeys(projectRoot);
  const symbolAssetKeys = new Set(
    (Array.isArray(starterTemplateIntent.symbols)
      ? starterTemplateIntent.symbols
      : Object.values(starterTemplateIntent.symbols ?? {}))
      .map((symbol) => symbol.assetKey.trim())
      .filter((key) => key.length > 0),
  );

  for (const spriteKey of slotSpriteKeys) {
    if (!symbolAssetKeys.has(spriteKey)) {
      issues.push({
        code: 'TEMPLATE_SYMBOL_ASSET_NOT_FOUND',
        category: IssueCategory.CONFIG,
        severity: 'error',
        message: `slotConfig spriteKey "${spriteKey}" has no matching symbol intent assetKey in ${SLOT_SYMBOLS_INTENT_FILE}. Reskin workflow: edit src/game/slot.config.ts first, then mirror the id/assetKey in ${SLOT_SYMBOLS_INTENT_FILE}.`,
        file: 'src/game/slot.config.ts',
        context: { spriteKey },
      });
    }
  }

  for (const assetKey of symbolAssetKeys) {
    if (!slotSpriteKeys.has(assetKey)) {
      issues.push({
        code: IssueCodes.CONFIG_INVALID,
        category: IssueCategory.CONFIG,
        severity: 'error',
        message: `Symbol intent assetKey "${assetKey}" is not referenced by slotConfig.symbols[].spriteKey. Remove it from ${SLOT_SYMBOLS_INTENT_FILE} or add the symbol to src/game/slot.config.ts.`,
        file: SLOT_SYMBOLS_INTENT_FILE,
        context: { assetKey },
      });
    }
  }

  const { config } = loadBuildConfig(projectRoot);
  const manifestPath = path.join(projectRoot, config.assets.manifestPath);
  const runtimeManifestKeys = readRuntimeManifestKeys(manifestPath);
  if (runtimeManifestKeys.size > 0) {
    for (const key of intentAssetKeys) {
      if (!runtimeManifestKeys.has(key)) {
        issues.push({
          code: IssueCodes.MANIFEST_KEY_COLLISION,
          category: IssueCategory.MANIFEST,
          severity: 'error',
          message: `Asset manifest intent key "${key}" is missing from generated ${config.assets.manifestPath}. Add the asset under assets/, declare it in ${ASSET_MANIFEST_INTENT_FILE}, then run pnpm assets.`,
          file: ASSET_MANIFEST_INTENT_FILE,
          context: { key },
        });
      }
    }
    for (const key of runtimeManifestKeys) {
      if (!intentAssetKeys.has(key)) {
        issues.push({
          code: IssueCodes.CONFIG_SCHEMA_DRIFT,
          category: IssueCategory.CONFIG,
          severity: 'warning',
          message: `Generated manifest key "${key}" is not declared in asset manifest intent — update ${ASSET_MANIFEST_INTENT_FILE} or regenerate.`,
          file: config.assets.manifestPath,
          context: { key },
        });
      }
    }
  }

  return issues;
}

export async function runStarterTemplateIntentValidation(
  projectRoot: string,
): Promise<ReturnType<typeof createReport>> {
  const issues = await validateStarterTemplateIntent(projectRoot);
  return createReport('template-intent:validate', issues);
}
