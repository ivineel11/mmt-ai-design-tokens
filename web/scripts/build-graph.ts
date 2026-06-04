/**
 * Build-time data pipeline.
 *
 * Reads the fully-resolved Shopify Polaris color themes (light + dark) and
 * derives a logical, layout-agnostic graph:
 *
 *   root ("Polaris Color")
 *     -> role   (bg, text, border, icon, avatar, ...)
 *       -> family (brand, success, critical, surface, fill, base, ...)
 *         -> token leaf (carries resolved light + dark color)
 *
 * The output is a static `src/data/graph.json`, so the app ships fully
 * offline with no runtime dependency on @shopify/polaris-tokens.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { themes } from "@shopify/polaris-tokens";
import type {
  ColorValue,
  GraphEdge,
  GraphNode,
  TokenGraph,
} from "../src/types.ts";

const POLARIS_VERSION = "9.4.2";
const LIGHT = themes.light.color as Record<string, string>;
const DARK = themes["dark-experimental"].color as Record<string, string>;

/**
 * Intent families take priority: a token mentioning one of these is grouped
 * by intent (the way the FigJam mindmap grouped success / caution / warning).
 */
const INTENT_FAMILIES = [
  "brand",
  "critical",
  "caution",
  "warning",
  "success",
  "info",
  "emphasis",
  "magic",
  "inverse",
  "transparent",
];

/** Human label overrides for specific `role/family` groups. */
const FAMILY_LABEL_OVERRIDES: Record<string, string> = {
  "backdrop/base": "Backdrop",
};

/** Structural fallbacks when a token carries no intent. */
const STRUCTURAL_FAMILIES = [
  "surface",
  "fill",
  "link",
  "focus",
  "secondary",
  "tertiary",
];

/**
 * Vertical display order for families within a role. ELK honours model order,
 * so emitting tokens grouped by this rank places e.g. Surface above Fill.
 */
const FAMILY_ORDER = [
  "base",
  "surface",
  "fill",
  "brand",
  "success",
  "info",
  "caution",
  "warning",
  "critical",
  "emphasis",
  "magic",
  "inverse",
  "transparent",
  "link",
  "focus",
  "secondary",
  "tertiary",
];

function familyRank(family: string): number {
  const index = FAMILY_ORDER.indexOf(family);
  return index === -1 ? FAMILY_ORDER.length : index;
}

function isColor(value: string | undefined): value is string {
  return typeof value === "string" && /^(rgba?|hsla?|#)/.test(value);
}

function parseColor(value: string): ColorValue {
  const rgbaMatch = value.match(/rgba?\(([^)]+)\)/i);
  if (rgbaMatch) {
    const parts = rgbaMatch[1].split(",").map((p) => p.trim());
    const [r, g, b] = parts.map((p) => Number.parseFloat(p));
    const alpha = parts[3] !== undefined ? Number.parseFloat(parts[3]) : 1;
    const toHex = (n: number) =>
      Math.round(n).toString(16).padStart(2, "0");
    return { rgba: value, hex: `#${toHex(r)}${toHex(g)}${toHex(b)}`, alpha };
  }
  if (value.startsWith("#")) {
    return { rgba: value, hex: value, alpha: 1 };
  }
  return { rgba: value, hex: value, alpha: 1 };
}

function titleCase(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Resolve which family bucket a token belongs to. */
function resolveFamily(segments: string[]): string {
  for (const intent of INTENT_FAMILIES) {
    if (segments.includes(intent)) return intent;
  }
  for (const structural of STRUCTURAL_FAMILIES) {
    if (segments.includes(structural)) return structural;
  }
  return "base";
}

function buildGraph(): TokenGraph {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const nodeById = new Map<string, GraphNode>();

  const ROOT_ID = "root";
  nodes.push({
    id: ROOT_ID,
    kind: "root",
    label: "Prism Colors",
    parentId: null,
    depth: 0,
    childCount: 0,
  });

  const ensureGroup = (
    id: string,
    kind: "role" | "family",
    label: string,
    parentId: string,
    depth: number,
    extra: Partial<GraphNode> = {},
  ): GraphNode => {
    let node = nodeById.get(id);
    if (!node) {
      node = { id, kind, label, parentId, depth, childCount: 0, ...extra };
      nodeById.set(id, node);
      nodes.push(node);
      edges.push({ id: `${parentId}__${id}`, source: parentId, target: id });
    }
    return node;
  };

  let darkOverrides = 0;
  const roleSet = new Set<string>();
  const familySet = new Set<string>();
  let tokenCount = 0;

  // Pre-resolve role/family, then order by role -> family rank -> name so that
  // both group nodes and their leaves emit in a stable, sensible model order.
  const tokenNames = Object.keys(LIGHT)
    .filter((name) => isColor(LIGHT[name]))
    .map((name) => {
      const short = name.replace(/^color-/, "");
      const segments = short.split("-");
      const role = segments[0];
      const family = resolveFamily(segments.slice(1));
      return { name, short, role, family };
    })
    .sort(
      (a, b) =>
        a.role.localeCompare(b.role) ||
        familyRank(a.family) - familyRank(b.family) ||
        a.name.localeCompare(b.name),
    );

  for (const { name: tokenName, short, role, family } of tokenNames) {

    roleSet.add(role);
    familySet.add(`${role}/${family}`);

    const roleId = `role:${role}`;
    const roleNode = ensureGroup(roleId, "role", titleCase(role), ROOT_ID, 1, {
      role,
    });
    roleNode.childCount = (roleNode.childCount ?? 0) + 0;

    const familyId = `family:${role}/${family}`;
    const familyLabel =
      FAMILY_LABEL_OVERRIDES[`${role}/${family}`] ?? titleCase(family);
    const familyNode = ensureGroup(familyId, "family", familyLabel, roleId, 2, {
      role,
      family,
    });

    const light = parseColor(LIGHT[tokenName]);
    const darkRaw = DARK[tokenName];
    const darkOverridden = isColor(darkRaw) && darkRaw !== LIGHT[tokenName];
    const dark = isColor(darkRaw) ? parseColor(darkRaw) : light;
    if (darkOverridden) darkOverrides += 1;

    const tokenId = `token:${tokenName}`;
    const tokenNode: GraphNode = {
      id: tokenId,
      kind: "token",
      label: short,
      parentId: familyId,
      depth: 3,
      role,
      family,
      cssVar: `--p-${tokenName}`,
      tokenName,
      light,
      dark,
      darkOverridden,
    };
    nodes.push(tokenNode);
    nodeById.set(tokenId, tokenNode);
    edges.push({ id: `${familyId}__${tokenId}`, source: familyId, target: tokenId });

    familyNode.childCount = (familyNode.childCount ?? 0) + 1;
    tokenCount += 1;
  }

  // Roll up descendant counts onto role + root nodes.
  for (const node of nodes) {
    if (node.kind === "family" && node.parentId) {
      const role = nodeById.get(node.parentId);
      if (role) role.childCount = (role.childCount ?? 0) + (node.childCount ?? 0);
    }
  }
  const root = nodes.find((n) => n.id === ROOT_ID)!;
  root.childCount = tokenCount;

  return {
    meta: {
      source: "@shopify/polaris-tokens",
      version: POLARIS_VERSION,
      generatedAt: new Date().toISOString(),
      tokenCount,
      roleCount: roleSet.size,
      familyCount: familySet.size,
      darkOverrides,
    },
    nodes,
    edges,
  };
}

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, "../src/data/graph.json");
const graph = buildGraph();
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, `${JSON.stringify(graph, null, 2)}\n`, "utf8");

console.log(
  `[build-graph] ${graph.meta.tokenCount} tokens, ${graph.meta.roleCount} roles, ` +
    `${graph.meta.familyCount} families, ${graph.meta.darkOverrides} dark overrides ` +
    `-> ${outPath}`,
);
