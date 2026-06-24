/**
 * Starter doctor — win overlay asset diagnostics (Phase E3.2).
 *
 * Validates winOverlay composition assets, effect catalog texture keys, and manifest
 * file presence from static config/manifest only. Does not boot runtime or load Pixi.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  collectWinOverlayAssetDiagnostics,
  type GeneratedManifestShape,
  type WinOverlayAssetDiagnostic,
} from '@fnx/sl-engine';
import { normalizeSlotAssetManifest } from '@fnx/sl-engine/composition';
import { loadBuildConfig } from '../config/buildConfigLoader.ts';
import { IssueCategory, IssueCodes, type PipelineIssue } from './pipelineTypes.ts';

const TEMPLATE_GAME_CONFIG_FILE = 'src/presentation/template.config.ts';
const ASSET_MANIFEST_INTENT_FILE = 'src/game/assets.intent.ts';

interface ManifestShape {
  readonly baseUrl?: string;
  readonly bundles?: ReadonlyArray<{
    readonly assets?: ReadonlyArray<{ readonly key?: string; readonly type?: string; readonly url?: string }>;
  }>;
}

export function mapWinOverlayAssetDiagnosticsToPipelineIssues(
  diagnostics: readonly WinOverlayAssetDiagnostic[],
): PipelineIssue[] {
  return diagnostics.map((diagnostic) => ({
    code: diagnostic.code,
    category: IssueCategory.CONFIG,
    severity: diagnostic.severity,
    message: `[win-overlay-assets:${diagnostic.severity}] ${diagnostic.code} ${diagnostic.message}`,
    file: TEMPLATE_GAME_CONFIG_FILE,
    context: {
      diagnosticCode: diagnostic.code,
      ruleLabel: diagnostic.ruleLabel,
      elementId: diagnostic.elementId,
      assetKey: diagnostic.assetKey,
      effectId: diagnostic.effectId,
      textureKey: diagnostic.textureKey,
      filePath: diagnostic.filePath,
    },
  }));
}

export async function runWinOverlayAssetDoctorValidation(projectRoot: string): Promise<PipelineIssue[]> {
  const templateConfigPath = path.join(projectRoot, TEMPLATE_GAME_CONFIG_FILE);
  if (!fs.existsSync(templateConfigPath)) {
    return [
      {
        code: IssueCodes.PIPELINE_CONFIG_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: `${TEMPLATE_GAME_CONFIG_FILE} missing — cannot run win overlay asset diagnostics`,
        file: TEMPLATE_GAME_CONFIG_FILE,
      },
    ];
  }

  let templateGameConfig: Record<string, unknown> | undefined;
  try {
    const mod = await import(pathToFileURL(templateConfigPath).href);
    templateGameConfig = mod.templateGameConfig as Record<string, unknown> | undefined;
    if (templateGameConfig == null) {
      return [
        {
          code: IssueCodes.CONFIG_INVALID,
          category: IssueCategory.CONFIG,
          severity: 'error',
          message: `${TEMPLATE_GAME_CONFIG_FILE} must export templateGameConfig.`,
          file: TEMPLATE_GAME_CONFIG_FILE,
        },
      ];
    }
  } catch (error) {
    return [
      {
        code: IssueCodes.CONFIG_INVALID,
        category: IssueCategory.CONFIG,
        severity: 'error',
        message: `Failed to load ${TEMPLATE_GAME_CONFIG_FILE} for win overlay asset diagnostics: ${error instanceof Error ? error.message : String(error)}`,
        file: TEMPLATE_GAME_CONFIG_FILE,
      },
    ];
  }

  const assetManifestIntent = await loadAssetManifestIntent(projectRoot);
  const generatedManifest = readGeneratedManifest(projectRoot);
  const existingManifestRelativePaths = collectExistingManifestRelativePaths(projectRoot, {
    assetManifestIntent,
    generatedManifest,
  });
  const diagnostics = collectWinOverlayAssetDiagnostics({
    templateGameConfig,
    assetManifestIntent,
    generatedManifest,
    existingManifestRelativePaths,
  });

  return mapWinOverlayAssetDiagnosticsToPipelineIssues(diagnostics);
}

async function loadAssetManifestIntent(
  projectRoot: string,
): Promise<Parameters<typeof normalizeSlotAssetManifest>[0] | undefined> {
  const manifestIntentPath = path.join(projectRoot, ASSET_MANIFEST_INTENT_FILE);
  if (!fs.existsSync(manifestIntentPath)) return undefined;
  try {
    const mod = await import(pathToFileURL(manifestIntentPath).href);
    return mod.assetManifestIntent;
  } catch {
    return undefined;
  }
}

function readGeneratedManifest(projectRoot: string): ManifestShape | undefined {
  try {
    const { config } = loadBuildConfig(projectRoot);
    const manifestPath = path.join(projectRoot, config.assets.manifestPath);
    if (!fs.existsSync(manifestPath)) return undefined;
    return JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as ManifestShape;
  } catch {
    return undefined;
  }
}

export function collectExistingManifestRelativePaths(
  projectRoot: string,
  sources: {
    readonly assetManifestIntent?: { readonly assets?: ReadonlyArray<{ readonly path?: string }> };
    readonly generatedManifest?: GeneratedManifestShape;
  },
): ReadonlySet<string> {
  const existing = new Set<string>();
  const assetsDir = path.join(projectRoot, 'assets');
  if (!fs.existsSync(assetsDir)) return existing;

  for (const asset of sources.assetManifestIntent?.assets ?? []) {
    const relativePath = asset.path?.trim();
    if (relativePath != null && relativePath.length > 0 && fs.existsSync(path.join(assetsDir, relativePath))) {
      existing.add(relativePath);
    }
  }

  const baseUrl = sources.generatedManifest?.baseUrl?.trim().replace(/^\//, '').replace(/\/$/, '') ?? 'assets';
  for (const bundle of sources.generatedManifest?.bundles ?? []) {
    for (const asset of bundle.assets ?? []) {
      const url = asset.url?.trim().replace(/^\//, '');
      if (url == null || url.length === 0) continue;
      const relativePath = url.startsWith(`${baseUrl}/`) ? url.slice(baseUrl.length + 1) : url;
      if (fs.existsSync(path.join(assetsDir, relativePath))) {
        existing.add(relativePath);
      }
    }
  }

  return existing;
}
