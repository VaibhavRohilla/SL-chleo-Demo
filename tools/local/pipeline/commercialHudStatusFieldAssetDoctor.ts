/**
 * Starter doctor — commercial HUD status field renderer asset diagnostics.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  collectCommercialHudStatusFieldAssetDiagnostics,
  validateSlotHudConfig,
  ConfigError,
} from '@fnx/sl-engine';
import type { CommercialHudStatusFieldAssetDiagnostic } from '@fnx/sl-engine';
import { loadBuildConfig } from '../config/buildConfigLoader.ts';
import { IssueCategory, IssueCodes, type PipelineIssue } from './pipelineTypes.ts';
import { STARTER_HUD_CONFIG_INDEX } from './hudConfigValidate.ts';

interface ManifestAsset {
  readonly key?: string;
  readonly type?: string;
  readonly url?: string;
  readonly meta?: Record<string, unknown>;
}

interface ManifestShape {
  readonly bundles?: Array<{ readonly assets?: ManifestAsset[] }>;
}

export function mapCommercialHudStatusFieldDiagnosticsToPipelineIssues(
  diagnostics: readonly CommercialHudStatusFieldAssetDiagnostic[],
): PipelineIssue[] {
  return diagnostics.map((d) => ({
    code: d.code,
    category: IssueCategory.CONFIG,
    severity: d.severity,
    message: `[commercial-hud-status-assets:${d.severity}] ${d.code} field "${d.fieldId}" ${d.message}`,
    file: STARTER_HUD_CONFIG_INDEX,
    context: {
      diagnosticCode: d.code,
      fieldId: d.fieldId,
      fontName: d.fontName,
      textureKey: d.textureKey,
    },
  }));
}

export async function runCommercialHudStatusFieldAssetDoctorValidation(
  projectRoot: string,
): Promise<PipelineIssue[]> {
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
      runtimeShellConfig?: { hud?: unknown };
      hudConfig?: unknown;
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
        message: `HUD config invalid before commercial status asset diagnostics: ${issue.path}: ${issue.message}`,
        file: STARTER_HUD_CONFIG_INDEX,
        context: { validationCode: issue.code, path: issue.path },
      }));
    }

    const catalog = collectCommercialHudStatusStaticAssetCatalog(projectRoot);
    const diagnostics = collectCommercialHudStatusFieldAssetDiagnostics(hud as never, catalog);
    return mapCommercialHudStatusFieldDiagnosticsToPipelineIssues(diagnostics);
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
        message: `Failed commercial HUD status asset diagnostics: ${e instanceof Error ? e.message : String(e)}`,
        file: STARTER_HUD_CONFIG_INDEX,
      },
    ];
  }
}

function collectCommercialHudStatusStaticAssetCatalog(projectRoot: string): {
  knownTextureKeys?: ReadonlySet<string>;
  knownBitmapFontNames?: ReadonlySet<string>;
} {
  const { config } = loadBuildConfig(projectRoot);
  const manifestPath = path.join(projectRoot, config.assets.manifestPath);
  const assetsDir = path.join(projectRoot, 'assets');
  const knownTextureKeys = new Set<string>();
  const knownBitmapFontNames = new Set<string>();

  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as ManifestShape;
      for (const bundle of manifest.bundles ?? []) {
        for (const asset of bundle.assets ?? []) {
          if (!asset.key || !asset.type) continue;
          if (asset.type === 'texture') knownTextureKeys.add(asset.key);
          const bitmapFontName = readBitmapFontName(asset);
          if (bitmapFontName) knownBitmapFontNames.add(bitmapFontName);
        }
      }
    } catch {
      // manifest parse failure handled elsewhere
    }
  }

  for (const fontName of collectBitmapFontNamesFromHudXml(assetsDir)) {
    knownBitmapFontNames.add(fontName);
  }

  return {
    ...(knownTextureKeys.size > 0 ? { knownTextureKeys } : {}),
    ...(knownBitmapFontNames.size > 0 ? { knownBitmapFontNames } : {}),
  };
}

function readBitmapFontName(asset: ManifestAsset): string | null {
  const name = asset.meta?.bitmapFontName ?? asset.meta?.fontName;
  return typeof name === 'string' && name.trim().length > 0 ? name.trim() : null;
}

function collectBitmapFontNamesFromHudXml(assetsDir: string): string[] {
  const hudDir = path.join(assetsDir, 'hud');
  if (!fs.existsSync(hudDir)) return [];
  const names: string[] = [];
  for (const entry of fs.readdirSync(hudDir)) {
    if (!entry.endsWith('.xml')) continue;
    const fullPath = path.join(hudDir, entry);
    try {
      const xml = fs.readFileSync(fullPath, 'utf-8');
      const match = /<info[^>]*face="([^"]+)"/i.exec(xml);
      if (match?.[1]) names.push(match[1].trim());
    } catch {
      // ignore unreadable xml
    }
  }
  return names;
}
