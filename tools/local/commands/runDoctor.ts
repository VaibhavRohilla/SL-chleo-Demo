/**
 * Starter Doctor — comprehensive project health check.
 */

import * as fs from 'fs';
import * as path from 'path';
import { loadBuildConfig } from '../config/buildConfigLoader.ts';
import {
  type PipelineIssue,
  type PipelineReport,
  IssueCategory,
  IssueCodes,
  createReport,
  printReport,
} from '../pipeline/pipelineTypes.ts';
import { validateManifest } from '../pipeline/manifestValidate.ts';
import { validateReferencedKeys } from '../pipeline/referencedKeysValidate.ts';
import { validateAssets } from '../pipeline/assetsValidate.ts';
import { validateSpine } from '../pipeline/spineValidate.ts';
import { validateLoading } from '../pipeline/loadingValidate.ts';
import { validateTemplateGameConfig } from '../pipeline/templateConfigValidate.ts';
import { runStarterTemplateIntentValidation } from '../pipeline/templateIntentValidate.ts';
import { runSymbolWinAuthoringDoctorValidation } from '../pipeline/symbolWinAuthoringDoctor.ts';
import { runWinTextAssetDoctorValidation } from '../pipeline/winTextAssetDoctor.ts';
import { runWinOverlayAssetDoctorValidation } from '../pipeline/winOverlayAssetDoctor.ts';
import { runStarterWinPresentationTimingDoctorValidation } from '../pipeline/starterWinPresentationTimingDoctor.ts';
import { runCommercialHudStatusFieldAssetDoctorValidation } from '../pipeline/commercialHudStatusFieldAssetDoctor.ts';
import { runHudBoardDoctorValidation } from '../pipeline/hudBoardDoctor.ts';
import { validateStarterHudConfig } from '../pipeline/hudConfigValidate.ts';
import { checkVendoredEngineInstallFreshness } from '../pipeline/vendoredEngineInstallFreshness.ts';
import { extractSlotConfigIdentity } from '../runtime-surfaces/slotConfigSurface.ts';
import { resolveProjectRoot } from '../utils/paths.ts';

export interface RunDoctorOptions {
  rootDir?: string;
  writeJson?: boolean;
  logger?: Pick<Console, 'log'>;
}

function checkEngineResolveTsconfig(projectRoot: string, issues: PipelineIssue[]): void {
  const filePath = path.join(projectRoot, 'tsconfig.engine-resolve.json');
  if (!fs.existsSync(filePath)) {
    issues.push({
      code: IssueCodes.PIPELINE_CONFIG_MISSING,
      category: IssueCategory.PIPELINE,
      severity: 'error',
      message: 'TypeScript engine resolve config missing: tsconfig.engine-resolve.json',
      file: 'tsconfig.engine-resolve.json',
    });
    return;
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  const forbiddenTokens = ['../../../../src/', 'workspace:', '@core/*', '@runtime/*', '@view/*'];
  for (const token of forbiddenTokens) {
    if (raw.includes(token)) {
      issues.push({
        code: IssueCodes.CONSUMER_INTERNAL_IMPORT,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: `tsconfig.engine-resolve.json must not reference monorepo or internal engine aliases (found "${token}")`,
        file: 'tsconfig.engine-resolve.json',
      });
    }
  }
}

function checkProjectStructure(projectRoot: string, issues: PipelineIssue[]): void {
  const requiredDirs = [
    'src',
    'src/game',
    'src/presentation',
    'src/presentation/hud',
    'src/integration',
    'src/internal',
    'assets',
    'tools',
  ];
  for (const dir of requiredDirs) {
    if (!fs.existsSync(path.join(projectRoot, dir))) {
      issues.push({
        code: IssueCodes.PIPELINE_DIR_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: `Required directory missing: ${dir}/`,
        file: dir,
      });
    }
  }
}

function checkSdkInstalled(projectRoot: string, issues: PipelineIssue[]): void {
  const sdkPath = path.join(projectRoot, 'node_modules', '@fnx', 'sl-engine');
  if (!fs.existsSync(sdkPath)) {
    issues.push({
      code: IssueCodes.PIPELINE_SDK_MISSING,
      category: IssueCategory.PIPELINE,
      severity: 'error',
      message: 'SDK package not installed — run pnpm install',
    });
    return;
  }

  const pkgPath = path.join(projectRoot, 'package.json');
  if (!fs.existsSync(pkgPath)) return;

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8')) as { dependencies?: Record<string, string> };
  const dependency = pkg.dependencies?.['@fnx/sl-engine'];
  const vendoredSpec = 'file:./vendor/sl-engine';
  const isExplicitTarballSpec = typeof dependency === 'string' && dependency.startsWith('file:') && dependency.endsWith('.tgz');
  if (!dependency) {
    issues.push({
      code: IssueCodes.PIPELINE_SDK_MISSING,
      category: IssueCategory.PIPELINE,
      severity: 'error',
      message: 'Missing dependencies.@fnx/sl-engine — add the vendored SDK spec or explicit SDK tarball and run pnpm install',
    });
    return;
  }
  if (dependency.startsWith('workspace:') || (dependency.startsWith('file:') && dependency !== vendoredSpec && !isExplicitTarballSpec)) {
    issues.push({
      code: IssueCodes.PIPELINE_SDK_NOT_VENDORED,
      category: IssueCategory.PIPELINE,
      severity: 'error',
      message: `dependencies.@fnx/sl-engine must be "${vendoredSpec}" or an explicit local .tgz tarball (found "${dependency}"). Workspace or arbitrary file paths can hide unpublished repo dependencies.`,
      file: 'package.json',
    });
    return;
  }

  if (dependency === vendoredSpec && !fs.existsSync(path.resolve(projectRoot, dependency.slice(5)))) {
    issues.push({
      code: IssueCodes.PIPELINE_SDK_MISSING,
      category: IssueCategory.PIPELINE,
      severity: 'error',
      message: 'SDK path missing: ./vendor/sl-engine',
      file: './vendor/sl-engine',
    });
  }
}

function checkEntryPoints(projectRoot: string, issues: PipelineIssue[]): void {
  if (!fs.existsSync(path.join(projectRoot, 'src/main.ts'))) {
    issues.push({
      code: IssueCodes.PIPELINE_ENTRY_MISSING,
      category: IssueCategory.PIPELINE,
      severity: 'error',
      message: 'Entry point missing: src/main.ts',
      file: 'src/main.ts',
    });
  }

  if (!fs.existsSync(path.join(projectRoot, 'src/index.html'))) {
    issues.push({
      code: IssueCodes.PIPELINE_HTML_MISSING,
      category: IssueCategory.PIPELINE,
      severity: 'error',
      message: 'HTML entry missing: src/index.html',
      file: 'src/index.html',
    });
  }
}

function checkConfigFiles(projectRoot: string, issues: PipelineIssue[]): void {
  const configFiles = [
    'src/internal/gameDefinition.ts',
    'src/internal/buildConfigRuntime.ts',
    'src/game/slot.config.ts',
    'src/game/totalBetSteps.ts',
    'src/presentation/template.config.ts',
    'src/integration/hooks.ts',
    'src/presentation/boot.config.ts',
    'src/game/features.config.ts',
    'src/presentation/audio.config.ts',
    'src/presentation/hud/index.ts',
    'src/presentation/hud/hudConfig.ts',
    'src/presentation/hud/hudTheme.ts',
    'src/presentation/hud/paytableConfig.ts',
    'src/presentation/hud/betPanelConfig.ts',
    'src/presentation/hud/autoplayPanelConfig.ts',
    'src/presentation/hud/settingsPanelConfig.ts',
  ];

  for (const file of configFiles) {
    if (!fs.existsSync(path.join(projectRoot, file))) {
      issues.push({
        code: IssueCodes.PIPELINE_CONFIG_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: `Config file missing: ${file}`,
        file,
      });
    }
  }
}

function checkGameFiles(projectRoot: string, issues: PipelineIssue[]): void {
  const gameFiles = ['src/game/GameUI.ts', 'src/game/WinFormatter.ts'];
  for (const file of gameFiles) {
    if (!fs.existsSync(path.join(projectRoot, file))) {
      issues.push({
        code: IssueCodes.PIPELINE_GAME_FILE_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'warning',
        message: `Game implementation file missing: ${file}`,
        file,
      });
    }
  }
}

function stripComments(content: string): string {
  type State = 'normal' | 'double' | 'single' | 'block' | 'line';
  let state: State = 'normal';
  let out = '';
  const length = content.length;
  let index = 0;

  while (index < length) {
    const char = content[index];
    const next = content[index + 1];

    if (state === 'line') {
      if (char === '\n') {
        out += char;
        state = 'normal';
      }
      index++;
      continue;
    }

    if (state === 'block') {
      if (char === '*' && next === '/') {
        out += ' ';
        index += 2;
        state = 'normal';
      } else {
        index++;
      }
      continue;
    }

    if (state === 'double') {
      out += char;
      if (char === '\\') {
        index++;
        if (index < length) {
          out += content[index];
          index++;
        } else {
          index++;
        }
      } else if (char === '"') {
        state = 'normal';
        index++;
      } else {
        index++;
      }
      continue;
    }

    if (state === 'single') {
      out += char;
      if (char === '\\') {
        index++;
        if (index < length) {
          out += content[index];
          index++;
        } else {
          index++;
        }
      } else if (char === "'") {
        state = 'normal';
        index++;
      } else {
        index++;
      }
      continue;
    }

    if (char === '/' && next === '*') {
      out += ' ';
      index += 2;
      state = 'block';
      continue;
    }

    if (char === '/' && next === '/') {
      out += ' ';
      index += 2;
      state = 'line';
      continue;
    }

    if (char === '"') {
      out += char;
      index++;
      state = 'double';
      continue;
    }

    if (char === "'") {
      out += char;
      index++;
      state = 'single';
      continue;
    }

    out += char;
    index++;
  }

  return out;
}

function normalizedForScan(content: string): string {
  return stripComments(content).replace(/\s+/g, ' ');
}

function checkCanonicalConsumer(projectRoot: string, issues: PipelineIssue[]): void {
  const srcFiles = [
    'src/main.ts',
    'src/internal/gameDefinition.ts',
    'src/presentation/boot.config.ts',
    'src/game/slot.config.ts',
    'src/game/features.config.ts',
    'src/presentation/audio.config.ts',
    'src/presentation/hud/index.ts',
    'src/presentation/hud/hudConfig.ts',
    'src/presentation/hud/hudTheme.ts',
    'src/presentation/hud/paytableConfig.ts',
    'src/presentation/hud/betPanelConfig.ts',
    'src/presentation/hud/autoplayPanelConfig.ts',
    'src/presentation/hud/settingsPanelConfig.ts',
    'src/game/GameUI.ts',
    'src/game/WinFormatter.ts',
    'src/game/DemoResultSource.ts',
    'src/integration/resultSource.ts',
    'src/integration/resultSource.demo.ts',
    'src/integration/resultSource.backend.ts',
    'src/integration/recoveryStorage.ts',
  ];

  const bannedDiTokens = ['createGameContainer', 'getCoreServices', 'ServiceTokens'];
  const bannedDiPattern = new RegExp(`\\b(${bannedDiTokens.join('|')})\\b`);

  for (const file of srcFiles) {
    const fullPath = path.join(projectRoot, file);
    if (!fs.existsSync(fullPath)) continue;

    const raw = fs.readFileSync(fullPath, 'utf-8');
    const scan = normalizedForScan(raw);

    if (/@fnx\/sl-engine\/internal/.test(scan)) {
      issues.push({
        code: IssueCodes.CONSUMER_INTERNAL_IMPORT,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: 'Internal SDK import detected — use public API only',
        file,
      });
    }

    if (bannedDiPattern.test(scan)) {
      issues.push({
        code: IssueCodes.CONSUMER_INTERNAL_IMPORT,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: 'DI-internal import detected (createGameContainer/getCoreServices/ServiceTokens) — use bootstrap() instead',
        file,
      });
    }
  }

  const mainPath = path.join(projectRoot, 'src/main.ts');
  if (!fs.existsSync(mainPath)) return;

  const mainRaw = fs.readFileSync(mainPath, 'utf-8');
  const mainScan = normalizedForScan(mainRaw);

  if (/\bnew\s+Game\s*\(/.test(mainScan)) {
    issues.push({
      code: IssueCodes.CONSUMER_DIRECT_GAME_CLASS,
      category: IssueCategory.PIPELINE,
      severity: 'warning',
      message: 'Direct Game class instantiation detected — use bootstrap() for canonical startup',
      file: 'src/main.ts',
    });
  }

  if (!/\bbootstrap\s*\(/.test(mainScan)) {
    issues.push({
      code: IssueCodes.CONSUMER_MISSING_BOOTSTRAP,
      category: IssueCategory.PIPELINE,
      severity: 'error',
      message: 'bootstrap() call not found in main.ts — canonical startup requires bootstrap()',
      file: 'src/main.ts',
    });
  }
}

function checkBuildConfig(projectRoot: string, issues: PipelineIssue[]): boolean {
  try {
    const { config } = loadBuildConfig(projectRoot);
    checkSlotConfigBuildConfigIdentityDrift(projectRoot, config, issues);
    return true;
  } catch (error) {
    issues.push({
      code: IssueCodes.CONFIG_INVALID,
      category: IssueCategory.CONFIG,
      severity: 'error',
      message: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

function checkSlotConfigBuildConfigIdentityDrift(
  projectRoot: string,
  buildConfig: ReturnType<typeof loadBuildConfig>['config'],
  issues: PipelineIssue[],
): void {
  const slotIdentity = extractSlotConfigIdentity(projectRoot);
  if (!slotIdentity.gameId && !slotIdentity.gameName && !slotIdentity.version) {
    return;
  }

  const canonicalHint =
    'Canonical authority: src/game/slot.config.ts — update identity there, then mirror game.id/name/version in build-config.json for tooling.';

  if (
    slotIdentity.gameId &&
    buildConfig.game?.id &&
    buildConfig.game.id !== slotIdentity.gameId
  ) {
    issues.push({
      code: IssueCodes.CONFIG_SCHEMA_DRIFT,
      category: IssueCategory.CONFIG,
      severity: 'error',
      message: `build-config.json game.id "${buildConfig.game.id}" does not match slotConfig.gameId "${slotIdentity.gameId}". ${canonicalHint}`,
      file: 'build-config.json',
      context: { field: 'game.id', slotConfig: slotIdentity.gameId, buildConfig: buildConfig.game.id },
    });
  }

  if (
    slotIdentity.gameName &&
    buildConfig.game?.name &&
    buildConfig.game.name !== slotIdentity.gameName
  ) {
    issues.push({
      code: IssueCodes.CONFIG_SCHEMA_DRIFT,
      category: IssueCategory.CONFIG,
      severity: 'warning',
      message: `build-config.json game.name "${buildConfig.game.name}" does not match slotConfig.gameName "${slotIdentity.gameName}". ${canonicalHint}`,
      file: 'build-config.json',
      context: { field: 'game.name', slotConfig: slotIdentity.gameName, buildConfig: buildConfig.game.name },
    });
  }

  if (
    slotIdentity.version &&
    buildConfig.game?.version &&
    buildConfig.game.version !== slotIdentity.version
  ) {
    issues.push({
      code: IssueCodes.CONFIG_SCHEMA_DRIFT,
      category: IssueCategory.CONFIG,
      severity: 'warning',
      message: `build-config.json game.version "${buildConfig.game.version}" does not match slotConfig.version "${slotIdentity.version}". ${canonicalHint}`,
      file: 'build-config.json',
      context: { field: 'game.version', slotConfig: slotIdentity.version, buildConfig: buildConfig.game.version },
    });
  }
}

function checkGeneratedArtifacts(projectRoot: string, issues: PipelineIssue[]): void {
  const manifestPath = path.join(projectRoot, 'assets', 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    issues.push({
      code: IssueCodes.MANIFEST_MISSING,
      category: IssueCategory.MANIFEST,
      severity: 'warning',
      message: 'Manifest not found — run: pnpm assets',
      file: 'assets/manifest.json',
    });
  }

  const generatedDir = path.join(projectRoot, 'generated');
  if (!fs.existsSync(generatedDir)) {
    issues.push({
      code: IssueCodes.PIPELINE_DIR_MISSING,
      category: IssueCategory.PIPELINE,
      severity: 'advisory',
      message: 'generated/ directory missing — will be created when pipeline reports are enabled',
      file: 'generated/',
    });
  }
}

export async function runDoctor(options: RunDoctorOptions = {}): Promise<PipelineReport> {
  const logger = options.logger ?? console;
  const projectRoot = resolveProjectRoot(options.rootDir);
  const writeJson = options.writeJson === true;

  logger.log('SL-Engine Starter Doctor\n');
  logger.log('='.repeat(60));

  const allIssues: PipelineIssue[] = [];
  const subReports: PipelineReport[] = [];

  logger.log('\n  [1/16] Build config...');
  const configValid = checkBuildConfig(projectRoot, allIssues);
  allIssues.push(...checkVendoredEngineInstallFreshness(projectRoot));

  logger.log('  [2/16] HUD runtime shell config...');
  const hudReport = await validateStarterHudConfig(projectRoot);
  subReports.push(hudReport);
  allIssues.push(...hudReport.issues);

  const manifestPath = path.join(projectRoot, 'assets', 'manifest.json');

  if (configValid) {
    logger.log('  [3/16] Project structure & canonical consumer...');
    checkProjectStructure(projectRoot, allIssues);
    checkEngineResolveTsconfig(projectRoot, allIssues);
    checkSdkInstalled(projectRoot, allIssues);
    checkEntryPoints(projectRoot, allIssues);
    checkConfigFiles(projectRoot, allIssues);
    checkGameFiles(projectRoot, allIssues);
    checkGeneratedArtifacts(projectRoot, allIssues);
    checkCanonicalConsumer(projectRoot, allIssues);

    logger.log('  [4/16] Template game config...');
    const templateConfigReport = validateTemplateGameConfig(projectRoot);
    subReports.push(templateConfigReport);
    allIssues.push(...templateConfigReport.issues);

    logger.log('  [5/16] Template asset/symbol intent (engine validators)...');
    const templateIntentReport = await runStarterTemplateIntentValidation(projectRoot);
    subReports.push(templateIntentReport);
    allIssues.push(...templateIntentReport.issues);

    logger.log('  [6/16] Symbol win authoring (validateSlotConfig + diagnostics)...');
    const symbolAuthoringIssues = await runSymbolWinAuthoringDoctorValidation(projectRoot);
    const symbolAuthoringReport = createReport('symbol-win-authoring:validate', symbolAuthoringIssues);
    subReports.push(symbolAuthoringReport);
    allIssues.push(...symbolAuthoringReport.issues);

    logger.log('  [7/16] Win text assets (renderer asset diagnostics)...');
    const winTextAssetIssues = await runWinTextAssetDoctorValidation(projectRoot);
    const winTextAssetReport = createReport('win-text-assets:validate', winTextAssetIssues);
    subReports.push(winTextAssetReport);
    allIssues.push(...winTextAssetReport.issues);

    logger.log('  [8/16] Win overlay assets...');
    const winOverlayAssetIssues = await runWinOverlayAssetDoctorValidation(projectRoot);
    const winOverlayAssetReport = createReport('win-overlay-assets:validate', winOverlayAssetIssues);
    subReports.push(winOverlayAssetReport);
    allIssues.push(...winOverlayAssetReport.issues);

    logger.log('  [9/16] Win presentation timing alignment...');
    const winTimingIssues = await runStarterWinPresentationTimingDoctorValidation(projectRoot);
    const winTimingReport = createReport('win-presentation-timing:validate', winTimingIssues);
    subReports.push(winTimingReport);
    allIssues.push(...winTimingReport.issues);

    logger.log('  [10/16] Commercial HUD status field assets...');
    const commercialHudStatusFieldIssues = await runCommercialHudStatusFieldAssetDoctorValidation(projectRoot);
    const commercialHudStatusFieldReport = createReport(
      'commercial-hud-status-assets:validate',
      commercialHudStatusFieldIssues,
    );
    subReports.push(commercialHudStatusFieldReport);
    allIssues.push(...commercialHudStatusFieldReport.issues);

    logger.log('  [11/16] HUD board authoring diagnostics...');
    const hudBoardIssues = await runHudBoardDoctorValidation(projectRoot);
    const hudBoardReport = createReport('hud-board:validate', hudBoardIssues);
    subReports.push(hudBoardReport);
    allIssues.push(...hudBoardReport.issues);

    logger.log('  [12/16] Asset validation...');
    const assetReport = validateAssets(projectRoot);
    subReports.push(assetReport);
    allIssues.push(...assetReport.issues);

    logger.log('  [13/16] Manifest validation...');
    if (fs.existsSync(manifestPath)) {
      const manifestReport = validateManifest(projectRoot);
      subReports.push(manifestReport);
      allIssues.push(...manifestReport.issues);
    }

    logger.log('  [14/16] Referenced asset keys...');
    if (fs.existsSync(manifestPath)) {
      const referencedKeysReport = validateReferencedKeys(projectRoot);
      if (!referencedKeysReport.metadata?.skipped) {
        subReports.push(referencedKeysReport);
        allIssues.push(...referencedKeysReport.issues);
      }
    }

    logger.log('  [15/16] Spine validation...');
    const spineReport = validateSpine(projectRoot);
    subReports.push(spineReport);
    allIssues.push(...spineReport.issues);

    logger.log('  [16/16] Loading validation...');
    if (fs.existsSync(manifestPath)) {
      const loadingReport = validateLoading(projectRoot);
      subReports.push(loadingReport);
      allIssues.push(...loadingReport.issues);
    }
  } else {
    logger.log('  [3-16] Skipped — build-config.json is invalid');
  }

  const report = createReport('doctor', allIssues, {
    subReportCount: subReports.length,
    subReports: subReports.map((subReport) => ({
      tool: subReport.tool,
      passed: subReport.passed,
      errors: subReport.summary.errors,
      warnings: subReport.summary.warnings,
    })),
  });

  logger.log(`\n${'='.repeat(60)}`);

  if (report.issues.length > 0) {
    logger.log('');
    printReport(report);
  }

  const total = report.issues.length;
  logger.log(`\n  ${total} issues total — ${report.summary.errors} errors, ${report.summary.warnings} warnings, ${report.summary.advisories} advisories`);

  if (writeJson) {
    const generatedDir = path.join(projectRoot, 'generated');
    fs.mkdirSync(generatedDir, { recursive: true });
    const reportPath = path.join(generatedDir, 'doctor-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf-8');
    logger.log(`  Report written: ${reportPath}`);
  }

  if (!report.passed) {
    logger.log('\n  Doctor found errors. Fix them before building.\n');
  } else if (report.summary.warnings > 0) {
    logger.log('\n  Doctor passed with warnings.\n');
  } else {
    logger.log('\n  All checks passed.\n');
  }

  return report;
}
