# @fnx/sl-engine (vendored runtime)

This folder contains the **vendored `@fnx/sl-engine` runtime** used by this starter project.

It is **not** the full SL-Engine repository. Only compiled `dist/` output and package metadata are shipped here.

**Engine documentation is not bundled** in this directory. Do not look for `docs/` under `vendor/sl-engine/`.

## Starter integration docs

Use the starter project's guides (paths relative to the generated project root):

- [`docs/STARTER_GUIDE.md`](../../docs/STARTER_GUIDE.md) — tuning walkthrough
- [`docs/INTEGRATION.md`](../../docs/INTEGRATION.md) — backend and recovery
- [`docs/ASSET_PIPELINE.md`](../../docs/ASSET_PIPELINE.md) — assets and doctor pipeline

For the full SDK API reference, use your SL-Engine distribution or evaluator handoff — not paths under `vendor/sl-engine/docs/`.

## Do not edit manually

Do **not** edit files under `vendor/sl-engine/dist/` by hand. Update the vendored SDK through your SL-Engine distribution or regeneration workflow.

## Entrypoints

| Import | Use |
|---|---|
| `@fnx/sl-engine` | `bootstrap`, `GameHandle`, config and outcome types |
| `@fnx/sl-engine/recovery` | Client recovery capture and validation |
| `@fnx/sl-engine/composition` | Win presentation and scene composition helpers |
| `@fnx/sl-engine/testing` | Vitest/CI helpers only; do not ship in player bundles |

## License

Proprietary — see `LICENSE`. Redistribution requires a separate agreement with Fnx Studios.
