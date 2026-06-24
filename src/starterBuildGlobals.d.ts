/**
 * Build-time flags injected by esbuild in `tools/local/commands/runDev.ts` and `runBuild.ts`.
 * Typecheck treats these as boolean; production builds set smoke to false so harness code is dropped.
 */
declare const __STARTER_SMOKE_ENABLED__: boolean;
