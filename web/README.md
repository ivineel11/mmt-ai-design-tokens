# Polaris Token Atlas

An interactive, node-based visualization of the **Shopify Polaris color tokens**,
rendered as a horizontal "star chart" constellation: a root that fans out to
roles, families, and individual token leaves. Built as a read-only explorer.

## What it shows

- **224 Polaris color tokens** resolved for both **light** and **dark** themes,
  sourced from [`@shopify/polaris-tokens`](https://www.npmjs.com/package/@shopify/polaris-tokens) v9.4.2.
- A 4-level hierarchy: `Polaris Color` -> **role** (`bg`, `text`, `border`,
  `icon`, `avatar`, ...) -> **family** (`brand`, `success`, `surface`, ...) ->
  **token leaf** (with light + dark swatches and resolved hex).
- 39 tokens carry a distinct dark value (flagged `+ dark`).

## How it works

```
@shopify/polaris-tokens  ->  scripts/build-graph.ts  ->  src/data/graph.json  ->  ELK layout  ->  React Flow
```

- `scripts/build-graph.ts` runs at build time (via the `predev` / `prebuild`
  hooks), resolves the themes, derives the hierarchy, and emits a static
  `src/data/graph.json`. The app therefore ships fully offline with no runtime
  dependency on the Polaris package.
- [`elkjs`](https://github.com/kieler/elkjs) computes a layered left-to-right
  layout; [`@xyflow/react`](https://reactflow.dev) renders the canvas with
  custom node components.

## Interactions

- **Pan / zoom / fit** via the canvas and controls.
- **Click a role or family hub** to expand / collapse it. The view starts with
  all roles collapsed for a clean entry point.
- **Click a token** to open the inspector: resolved light + dark values, the
  CSS custom-property name, and a role-aware live preview. The selected branch
  is illuminated while the rest dims.
- **Search** (`success`, `bg-fill`, ...) dims non-matches and zooms to hits.
- **Light / Dark toggle** flips which swatch the cards and previews emphasize.

## Motion

Uses React's experimental **View Transitions** (`<ViewTransition>`):
inspector enter/exit, a shared-element inspector hero that morphs as you move
between tokens, and a `theme-flip` cross-dissolve. Honors
`prefers-reduced-motion` and degrades gracefully on unsupported browsers.

> Requires the experimental React channel for `ViewTransition`; pinned in
> `package.json`. An `.npmrc` enables `legacy-peer-deps` because the experimental
> version string does not satisfy some libraries' `react` peer ranges.

## Develop

```bash
npm install
npm run dev      # regenerates graph.json, then starts Vite on :5273
npm run build    # typecheck + production build
```

## Layout of the code

| Path | Purpose |
| --- | --- |
| `scripts/build-graph.ts` | Build-time token -> graph pipeline |
| `src/types.ts` | Shared graph types |
| `src/graph/model.ts` | Loads `graph.json`, ancestor/descendant helpers |
| `src/layout/elk.ts` | ELK layered layout -> React Flow nodes/edges |
| `src/nodes/*` | Custom Root / Group / Token node components |
| `src/components/*` | Masthead (search + toggle) and Inspector panel |
| `src/state/atlas.tsx` | Interaction-state context |
| `src/motion/view-transition.ts` | Typed access to the experimental VT API |
| `src/styles/*` | Star-chart visual system, inspector, transitions |
