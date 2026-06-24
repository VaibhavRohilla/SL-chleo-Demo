# SL-Engine Starter Contract

## Purpose

This document defines the production contract for the generated starter project.

- Starter owns game content, config, tooling code, and vendored runtime package.
- `tools/` is starter-local, not package-proxied.
- Generator output must install and run outside this monorepo.

## Starter Tooling Surface

```text
tools/
  assets.ts
  doctor.ts
  build.ts
  dev.ts
  build-config.schema.json
  local/**
```

- `assets.ts` — starter asset pipeline command entry
- `doctor.ts` — starter project health command entry
- `build.ts` — starter production build command entry
- `dev.ts` — starter dev server command entry
- `local/**` — local tooling implementation
- `build-config.schema.json` — schema mirror for IDE validation

## Starter Script Surface

```json
{
  "dev": "node tools/run-ts.mjs tools/dev.ts",
  "build": "node tools/run-ts.mjs tools/build.ts",
  "typecheck": "tsc --noEmit",
  "assets": "node tools/run-ts.mjs tools/assets.ts",
  "doctor": "node tools/run-ts.mjs tools/doctor.ts",
  "clean": "node -e \"const fs=require('node:fs');fs.rmSync('dist',{recursive:true,force:true});const dir='generated';if(fs.existsSync(dir)){for(const file of fs.readdirSync(dir)){if(file.endsWith('.json'))fs.rmSync(dir+'/'+file,{force:true});}}\""
}
```

## TypeScript resolution

- `tsconfig.engine-resolve.json` is the single authority for `@fnx/sl-engine` import paths in generated starters.
- `tsconfig.json` must extend `./tsconfig.engine-resolve.json`.
- **Vendored mode (default):** paths resolve to `./vendor/sl-engine/dist/*.d.ts`.
- **Installed mode (explicit SDK tarball/registry spec):** paths resolve to `./node_modules/@fnx/sl-engine/dist/*.d.ts`.
- Generated starters must never ship monorepo `../../../../src/` aliases or internal `@core/*` mirrors.

## Dependency Contract

- `dependencies.@fnx/sl-engine` must be `file:./vendor/sl-engine`
- no external tooling package dependency in any section
- no `workspace:` protocol dependency specs
- no `file:` dependency specs except the vendored engine path above

## Vendored Engine Contract

`vendor/sl-engine` must be a package-valid runtime surface:

- package root contains `package.json`
- `package.json.name` is `@fnx/sl-engine`
- `dist/index.js`, `dist/index.cjs`, and `dist/index.d.ts` exist

## Config Authority

- **Game identity (canonical):** `src/game/slot.config.ts` (`gameId`, `gameName`, `version`)
- **Build/tooling identity mirror:** `build-config.json` `game.id` / `game.name` (stamped at generation to match `slot.config.ts`)
- Allowed `build-config.json` groups: `game`, `display`, `assets`, `boot`, `spinFeel`
- Schema artifact for IDEs: `tools/build-config.schema.json`
- Visual/layout/spin-feel config: `src/presentation/template.config.ts` (must not override slot identity)
- Backend integration seam: `src/integration/resultSource.ts`
- Recovery persistence example: `src/integration/recoveryStorage.ts`
- Lifecycle hooks: `src/integration/hooks.ts`
- Hook wiring: `src/integration/registerHooks.ts`; `src/main.ts` is bootstrap composition only
- Composition glue (generator-owned): `src/internal/gameDefinition.ts`, `src/internal/composeEngineGameDefinition.ts`
- Browser smoke harness: opt-in via `?slTest=1` → `src/dev/smokeDevEntry.ts` (not the default path)

## Source layout (generated classic starter)

Open `src/` first. Folder names explain ownership; each top-level folder includes a short README.

| Folder | Ownership |
|---|---|
| `src/game/` | Slot definition and symbol/bet authority |
| `src/presentation/` | Visual, HUD, audio, boot, win presentation |
| `src/integration/` | Backend, recovery, and hooks host seams |
| `src/internal/` | Generator/engine composition glue — normally do not edit |
| `src/dev/` | Smoke/dev-only utilities |
| `src/examples/` | Optional examples only |

Folder READMEs: `src/game/README.md`, `src/presentation/README.md`, `src/integration/README.md`, `src/internal/README.md`.

## Artifact Policy

- `assets/manifest.json`: generated, committed, runtime-required
- `assets/audio/sprites/*`: generated, committed, runtime-required when audio sprites are used
- `src/Asset.d.ts`: generated, committed, DX-only
- `generated/*.json`: generated, uncommitted, DX diagnostics only
- `dist/`: generated, uncommitted, build output only

## Verification Scope

Contract checks validate tooling ownership, dependency posture, vendored runtime shape, script surface, and docs alignment.
