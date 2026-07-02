import rawTokens from "../../../dist/web/tokens";
import tokensSource from "../../../tokens/tokens.json";

/**
 * The generated token object mixes primitive palettes (nested objects keyed by
 * numeric step), flat semantic colors (kebab-case string values), typography
 * composites, and primitive/semantic scales. This module reshapes that tree into
 * flat, render-ready section data for the docs site.
 */

const tokens = rawTokens as unknown as TokenRoot;

/**
 * The generated output resolves semantic tokens to raw hex/gradient values,
 * losing the `{color.family.step}` references. Read them back from the
 * Tokens Studio source so the docs can show the primitive each semantic maps to.
 */
const semanticColorSource = (
  tokensSource as {
    semantic: { color: Record<string, { value: string; type: string }> };
  }
).semantic.color;

const stripRefs = (value: string): string => value.replace(/[{}]/g, "");

/** Semantic color key (e.g. "bg-fill-brand") -> primitive reference string. */
const mappedPrimitive = (semanticKey: string): string | undefined => {
  const entry = semanticColorSource[semanticKey];
  return entry ? stripRefs(entry.value) : undefined;
};

type ColorLeaf = string;
type ColorGroup = Record<string, ColorLeaf>;

interface TypographyLeaf {
  fontFamily: string;
  fontWeight: number;
  fontSize: string;
  lineHeight: string;
  letterSpacing?: string;
  fontStyle?: string;
}

interface TokenRoot {
  color: Record<string, ColorLeaf | ColorGroup>;
  fontFamily: Record<string, string>;
  fontWeight: Record<string, number | { weight: number; style: string }>;
  fontSize: Record<string, string>;
  lineHeight: Record<string, string>;
  letterSpacing: Record<string, string>;
  spacing: Record<string, string>;
  borderRadius: Record<string, string>;
  iconSize: Record<string, string>;
  radius: Record<string, string>;
  icon: Record<string, string>;
  display: unknown;
  headline: unknown;
  title: unknown;
  body: unknown;
  label: unknown;
}

export interface ColorTokenRow {
  name: string;
  value: string;
  isGradient: boolean;
  /** Primitive token(s) this semantic token maps to, e.g. "color.brand.600". */
  mapped?: string;
}

export interface PaletteData {
  name: string;
  steps: ColorTokenRow[];
}

export interface ScaleRow {
  name: string;
  value: string;
}

export interface TypographyRow {
  name: string;
  cssVarBase: string;
  font: TypographyLeaf;
}

const isGradient = (value: string): boolean =>
  typeof value === "string" && value.trim().startsWith("linear-gradient");

const isColorGroup = (value: ColorLeaf | ColorGroup): value is ColorGroup =>
  typeof value === "object" && value !== null;

/** kebab / dotted token path -> css custom property base (matches Style Dictionary output). */
const toCssVar = (segments: string[]): string =>
  "--" +
  segments
    .join("-")
    .replace(/\./g, "-")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();

/** Dotted token name (e.g. "color.bg-fill-brand") -> CSS custom property. */
export const cssVarFromName = (name: string): string => toCssVar(name.split("."));

/** The canonical primitive palette order from the design system. */
const PALETTE_ORDER = [
  "neutral",
  "brand",
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
] as const;

export const primitivePalettes: PaletteData[] = PALETTE_ORDER.flatMap((name) => {
  const group = tokens.color[name];
  if (!group || !isColorGroup(group)) return [];
  const steps: ColorTokenRow[] = Object.entries(group).map(([step, value]) => ({
    name: `color.${name}.${step}`,
    value,
    isGradient: false,
  }));
  return [{ name, steps }];
});

interface SemanticColorGroup {
  id: string;
  title: string;
  rows: ColorTokenRow[];
}

const SEMANTIC_GROUPS: { id: string; title: string; match: (k: string) => boolean }[] =
  [
    { id: "bg", title: "Background", match: (k) => k === "bg" || k.startsWith("bg-") },
    { id: "text", title: "Text", match: (k) => k === "text" || k.startsWith("text-") },
    {
      id: "border",
      title: "Border",
      match: (k) => k === "border" || k.startsWith("border-"),
    },
    { id: "icon", title: "Icon", match: (k) => k === "icon" || k.startsWith("icon-") },
  ];

export const semanticColorGroups: SemanticColorGroup[] = (() => {
  const flat: [string, string][] = Object.entries(tokens.color).filter(
    ([, v]) => !isColorGroup(v),
  ) as [string, string][];

  return SEMANTIC_GROUPS.map((group) => ({
    id: group.id,
    title: group.title,
    rows: flat
      .filter(([k]) => group.match(k) && !k.startsWith("exp-"))
      .map(([k, v]) => ({
        name: `color.${k}`,
        value: v,
        isGradient: isGradient(v),
        mapped: mappedPrimitive(k),
      })),
  })).filter((g) => g.rows.length > 0);
})();

/** Experimental exp-* palette exposed in the generated output. */
export const experimentalColors: ColorTokenRow[] = (
  Object.entries(tokens.color).filter(([, v]) => !isColorGroup(v)) as [
    string,
    string,
  ][]
)
  .filter(([k]) => k.startsWith("exp-"))
  .map(([k, v]) => ({
    name: `color.${k}`,
    value: v,
    isGradient: isGradient(v),
    mapped: mappedPrimitive(k),
  }));

/** Recursively flatten a typography composite tree into leaf rows. */
const flattenTypography = (node: unknown, path: string[]): TypographyRow[] => {
  if (node && typeof node === "object" && "fontSize" in (node as object)) {
    const font = node as TypographyLeaf;
    return [{ name: path.join("."), cssVarBase: toCssVar(path), font }];
  }
  if (node && typeof node === "object") {
    return Object.entries(node as Record<string, unknown>).flatMap(([key, child]) =>
      flattenTypography(child, [...path, key]),
    );
  }
  return [];
};

export interface TypographyCategory {
  id: string;
  title: string;
  rows: TypographyRow[];
}

const TYPOGRAPHY_KEYS: { key: keyof TokenRoot; title: string }[] = [
  { key: "display", title: "Display" },
  { key: "headline", title: "Headline" },
  { key: "title", title: "Title" },
  { key: "body", title: "Body" },
  { key: "label", title: "Label" },
];

export const typographyCategories: TypographyCategory[] = TYPOGRAPHY_KEYS.map(
  ({ key, title }) => ({
    id: key,
    title,
    rows: flattenTypography(tokens[key], [key]),
  }),
);

const scaleFrom = (
  group: Record<string, string>,
  prefix: string,
): ScaleRow[] =>
  Object.entries(group).map(([k, v]) => ({ name: `${prefix}.${k}`, value: v }));

export const spacingScale = scaleFrom(tokens.spacing, "spacing");
export const borderRadiusScale = scaleFrom(tokens.borderRadius, "borderRadius");
export const semanticRadiusScale = scaleFrom(tokens.radius, "radius");
export const iconSizeScale = scaleFrom(tokens.iconSize, "iconSize");
export const semanticIconScale = scaleFrom(tokens.icon, "icon");
export const fontSizeScale = scaleFrom(tokens.fontSize, "fontSize");
export const lineHeightScale = scaleFrom(tokens.lineHeight, "lineHeight");
export const letterSpacingScale = scaleFrom(tokens.letterSpacing, "letterSpacing");

export const fontFamilyRows: ScaleRow[] = Object.entries(tokens.fontFamily).map(
  ([k, v]) => ({ name: `fontFamily.${k}`, value: v }),
);

export const fontWeightRows: ScaleRow[] = Object.entries(tokens.fontWeight).map(
  ([k, v]) => ({
    name: `fontWeight.${k}`,
    value:
      typeof v === "object"
        ? `${v.weight} · ${v.style}`
        : String(v),
  }),
);

/** Aggregate counts for the intro / summary strip. */
export const tokenCounts = {
  palettes: primitivePalettes.length,
  paletteSwatches: primitivePalettes.reduce((n, p) => n + p.steps.length, 0),
  semanticColors: semanticColorGroups.reduce((n, g) => n + g.rows.length, 0),
  typography: typographyCategories.reduce((n, c) => n + c.rows.length, 0),
  spacing: spacingScale.length,
  radius: semanticRadiusScale.length,
};
