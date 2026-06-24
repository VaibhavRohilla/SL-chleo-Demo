/**
 * Detects stale `node_modules/@fnx/sl-engine` copies after `vendor/sl-engine/dist` is resynced.
 * pnpm file: dependencies do not always relink when only vendored dist bytes change.
 */

import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { IssueCategory, IssueCodes, type PipelineIssue } from './pipelineTypes.ts';

const VENDORED_ENGINE_SPEC = 'file:./vendor/sl-engine';
const DIST_ENTRY = path.join('dist', 'index.js');

function sha256File(filePath: string): string | null {
  if (!fs.existsSync(filePath)) return null;
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

export function checkVendoredEngineInstallFreshness(projectRoot: string): PipelineIssue[] {
  const pkgPath = path.join(projectRoot, 'package.json');
  if (!fs.existsSync(pkgPath)) return [];

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { dependencies?: Record<string, string> };
  if (pkg.dependencies?.['@fnx/sl-engine'] !== VENDORED_ENGINE_SPEC) return [];

  const vendorDist = path.join(projectRoot, 'vendor', 'sl-engine', DIST_ENTRY);
  const installedDist = path.join(projectRoot, 'node_modules', '@fnx', 'sl-engine', DIST_ENTRY);

  if (!fs.existsSync(vendorDist)) {
    return [
      {
        code: IssueCodes.PIPELINE_SDK_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: 'Vendored SDK dist missing — run `pnpm build:sdk` from the SL-Engine repo root (or restore vendor/sl-engine/dist).',
        file: 'vendor/sl-engine/dist/index.js',
      },
    ];
  }

  if (!fs.existsSync(installedDist)) {
    return [
      {
        code: IssueCodes.PIPELINE_SDK_MISSING,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message: 'SDK package not installed — run `pnpm install` in the starter project root.',
      },
    ];
  }

  const vendorHash = sha256File(vendorDist);
  const installedHash = sha256File(installedDist);
  if (vendorHash && installedHash && vendorHash !== installedHash) {
    return [
      {
        code: IssueCodes.PIPELINE_SDK_STALE,
        category: IssueCategory.PIPELINE,
        severity: 'error',
        message:
          'Installed @fnx/sl-engine is stale relative to vendor/sl-engine/dist — remove node_modules and run `pnpm install` (or `pnpm install --force`) after syncing the vendored SDK.',
        file: 'node_modules/@fnx/sl-engine/dist/index.js',
        context: { vendorDistSha256: vendorHash, installedDistSha256: installedHash },
      },
    ];
  }

  return [];
}
