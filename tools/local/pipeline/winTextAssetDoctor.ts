/**
 * Starter doctor — win text renderer asset diagnostics.
 *
 * Loads `src/internal/gameDefinition.ts`, runs `validateSlotConfig`, then
 * validates bitmapText / digitSprites asset contracts from static catalogs only.
 * This tooling path does not load Pixi assets or inspect runtime caches.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  collectWinTextAssetDiagnostics,
  validateSlotConfig,
  ConfigError,
} from '@fnx/sl-engine';
import type { WinTextAssetDiagnostic } from '@fnx/sl-engine';
import { loadBuildConfig } from '../config/buildConfigLoader.ts';
import { IssueCategory, IssueCodes, type PipelineIssue } from './pipelineTypes.ts';

interface ManifestAsset {
  readonly key?: string;
  readonly type?: string;
  readonly url?: string;
  readonly meta?: Record<string, unknown>;
}

interface ManifestShape {
  readonly bundles?: Array<{ readonly assets?: ManifestAsset[] }>;
}

interface WinTextStaticAssetCatalog {
  readonly knownTextureKeys?: ReadonlySet<string>;
  readonly knownBitmapFontNames?: ReadonlySet<string>;
}

export function mapWinTextAssetDiagnosticsToPipelineIssues(
  diagnostics: readonly WinTextAssetDiagnostic[],
): PipelineIssue[] {
  return diagnostics.map((d) => ({
    code: d.code,
    category: IssueCategory.CONFIG,
    severity: d.severity,
    message: `[win-text-assets:${d.severity}] ${d.code} ${formatDiagnosticScope(d)} ${d.message}`,
    file: 'src/presentation/template.config.ts',
    context: {
      diagnosticCode: d.code,
      rendererType: d.rendererType,
      scope: d.scope,
      tierName: d.tierName,
      glyph: d.glyph,
      assetKey: d.assetKey,
      fontName: d.fontName,
    },
  }));
}

export async function runWinTextAssetDoctorValidation(projectRoot: string): Promise<PipelineIssue[]> {
  const gameDefPath = path.join(projectRoot, 'src/internal/gameDefinition.ts');
  if (!fs.existsSync(gameDefPath)) {
    return [
      {
        code: IssueCodes.PIPELINE_CONFIG_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: 'gameDefinition.ts missing — cannot run win text asset diagnostics',
        file: 'src/internal/gameDefinition.ts',
      },
    ];
  }

  try {
    const mod = await import(pathToFileURL(gameDefPath).href);
    const gd = mod.gameDefinition as {
      slotConfig?: unknown;
      winPresenterConfigOverrides?: unknown;
    } | undefined;
    if (!gd?.slotConfig) {
      return [
        {
          code: IssueCodes.CONFIG_INVALID,
          category: IssueCategory.CONFIG,
          severity: 'error',
          message: 'gameDefinition export has no slotConfig — cannot run win text asset diagnostics',
          file: 'src/internal/gameDefinition.ts',
        },
      ];
    }

    validateSlotConfig(gd.slotConfig);
    const catalog = collectWinTextStaticAssetCatalog(projectRoot);
    const diagnostics = collectWinTextAssetDiagnostics(gd.winPresenterConfigOverrides ?? {}, {
      useCatalogDefaults: true,
      knownTextureKeys: catalog.knownTextureKeys,
      knownBitmapFontNames: catalog.knownBitmapFontNames,
    });
    return mapWinTextAssetDiagnosticsToPipelineIssues(diagnostics);
  } catch (e) {
    if (e instanceof ConfigError) {
      return [
        {
          code: IssueCodes.CONFIG_INVALID,
          category: IssueCategory.CONFIG,
          severity: 'error',
          message: `SlotConfig failed validateSlotConfig before win text asset diagnostics: ${e.message} (${e.code})`,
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
        message: `Failed to load gameDefinition for win text asset diagnostics: ${e instanceof Error ? e.message : String(e)}`,
        file: 'src/internal/gameDefinition.ts',
      },
    ];
  }
}

function collectWinTextStaticAssetCatalog(projectRoot: string): WinTextStaticAssetCatalog {
  const { config } = loadBuildConfig(projectRoot);
  const manifestPath = path.join(projectRoot, config.assets.manifestPath);
  if (!fs.existsSync(manifestPath)) return {};

  let manifest: ManifestShape;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as ManifestShape;
  } catch {
    return {};
  }

  const knownTextureKeys = new Set<string>();
  const knownBitmapFontNames = new Set<string>();
  const assetsDir = path.join(projectRoot, 'assets');

  for (const bundle of manifest.bundles ?? []) {
    for (const asset of bundle.assets ?? []) {
      if (!asset.key || !asset.type) continue;
      if (asset.type === 'texture') knownTextureKeys.add(asset.key);
      if (asset.type === 'spritesheet' && asset.url) {
        for (const frame of collectSpritesheetFrameKeys(path.join(assetsDir, decodeAssetUrl(asset.url)))) {
          knownTextureKeys.add(frame);
        }
      }
      const bitmapFontName = readBitmapFontName(asset);
      if (bitmapFontName) knownBitmapFontNames.add(bitmapFontName);
    }
  }

  return {
    ...(knownTextureKeys.size > 0 ? { knownTextureKeys } : {}),
    ...(knownBitmapFontNames.size > 0 ? { knownBitmapFontNames } : {}),
  } as WinTextStaticAssetCatalog;
}

function collectSpritesheetFrameKeys(atlasJsonPath: string): string[] {
  if (!fs.existsSync(atlasJsonPath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(atlasJsonPath, 'utf-8')) as {
      frames?: Record<string, unknown> | Array<{ filename?: unknown }>;
    };
    if (Array.isArray(raw.frames)) {
      return raw.frames.flatMap((frame) => typeof frame.filename === 'string' ? [frame.filename] : []);
    }
    if (raw.frames && typeof raw.frames === 'object') {
      return Object.keys(raw.frames);
    }
  } catch {
    return [];
  }
  return [];
}

function readBitmapFontName(asset: ManifestAsset): string | null {
  const name = asset.meta?.bitmapFontName ?? asset.meta?.fontName;
  return typeof name === 'string' && name.trim().length > 0 ? name.trim() : null;
}

function decodeAssetUrl(url: string): string {
  try {
    return decodeURIComponent(url);
  } catch {
    return url;
  }
}

function formatDiagnosticScope(diagnostic: WinTextAssetDiagnostic): string {
  return diagnostic.scope === 'tier' ? `tier "${diagnostic.tierName ?? '<unknown>'}"` : 'global';
}
