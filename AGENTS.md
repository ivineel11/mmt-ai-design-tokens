# AGENTS.md

## Cursor Cloud specific instructions

This repo is a **design-tokens build pipeline** (not a running service). Tokens are authored in
`tokens/tokens.json` (Tokens Studio / W3C DTCG format) and compiled to platform outputs with
Style Dictionary.

- Node 22 + npm are used; dependencies are refreshed automatically by the environment update script (`npm install`).
- The single command for this project is `npm run build:tokens` (see `package.json`). It is the
  build, the run, and the validation step all at once: it resolves/validates all `{references}` in
  the token JSON and (re)generates the outputs. There is **no separate lint or test suite**.
- Outputs are written to `dist/` (and are committed to the repo):
  - `dist/web/tokens.css`, `dist/web/tokens.ts`, `dist/ios/Tokens.swift`, `dist/android/Tokens.kt`.
- Non-obvious: the generated `dist/` files are checked in, so after changing tokens you should run
  `npm run build:tokens` and commit the regenerated outputs. A clean build against unchanged tokens
  reproduces byte-identical `dist/` files (a no-op `git diff` is the success signal).
