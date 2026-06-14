import StyleDictionary from "style-dictionary";
import { register } from "@tokens-studio/sd-transforms";

/**
 * Build platform-specific code from tokens/tokens.json (Tokens Studio export).
 *
 * Pipeline:
 *   tokens-studio preprocessor  -> hoists `primitives`/`semantic` sets to root
 *                                  (so `{fontFamily.x}` refs resolve) and aligns types
 *   mmt/rename-negative         -> `-12` keys become `minus12` (avoids name collisions)
 *   expand                      -> composite `typography` tokens become individual
 *                                  fontFamily / fontWeight / fontSize / lineHeight / letterSpacing
 *
 * Outputs: web (CSS vars + ESM), iOS (SwiftUI Swift enum), Android (Compose Kotlin object).
 */

await register(StyleDictionary, { excludeParentKeys: true });

const PX = /^-?\d*\.?\d+px$/;

// Common CSS font-weight name -> numeric weight. Style words (italic/oblique) are
// stripped first; what remains maps to a number. Pure styles fall back to 400.
const FONT_WEIGHTS = {
  thin: 100,
  hairline: 100,
  extralight: 200,
  ultralight: 200,
  light: 300,
  normal: 400,
  regular: 400,
  roman: 400,
  book: 400,
  medium: 500,
  semibold: 600,
  demibold: 600,
  bold: 700,
  extrabold: 800,
  ultrabold: 800,
  heavy: 800,
  black: 900,
};

const typeOf = (t) => t.$type ?? t.type;
const valueOf = (t) => t.$value ?? t.value;

/** `-12` style object keys collide with `12` once camel/kebab-cased; rename them. */
function renameNegativeKeys(node) {
  if (node === null || typeof node !== "object" || Array.isArray(node)) {
    return node;
  }
  const out = {};
  for (const [key, child] of Object.entries(node)) {
    const renamed = /^-/.test(key) ? `minus${key.slice(1)}` : key;
    out[renamed] = renameNegativeKeys(child);
  }
  return out;
}

StyleDictionary.registerPreprocessor({
  name: "mmt/rename-negative",
  preprocessor: (dictionary) => renameNegativeKeys(dictionary),
});

// Named font weights (incl. the malformed "Italic" / "Semibold Italic") -> numbers.
StyleDictionary.registerTransform({
  name: "mmt/fontWeight/number",
  type: "value",
  transitive: true,
  filter: (token) => typeOf(token) === "fontWeight" && typeof valueOf(token) === "string",
  transform: (token) => {
    const raw = `${valueOf(token)}`.toLowerCase();
    const cleaned = raw.replace(/italic|oblique|normal/g, "").replace(/\s/g, "");
    if (cleaned && FONT_WEIGHTS[cleaned] !== undefined) return FONT_WEIGHTS[cleaned];
    const numeric = Number(raw);
    return Number.isFinite(numeric) ? numeric : 400;
  },
});

// iOS: strip the px unit so dimensions/sizes become bare CGFloat-compatible numbers.
StyleDictionary.registerTransform({
  name: "mmt/dimension/unitless",
  type: "value",
  transitive: true,
  filter: (token) => typeof valueOf(token) === "string" && PX.test(valueOf(token)),
  transform: (token) => parseFloat(valueOf(token)),
});

// Android: px -> Compose units. Text metrics use sp, everything else uses dp.
StyleDictionary.registerTransform({
  name: "mmt/dimension/compose",
  type: "value",
  transitive: true,
  filter: (token) => typeof valueOf(token) === "string" && PX.test(valueOf(token)),
  transform: (token) => {
    const n = parseFloat(valueOf(token));
    const isText = ["fontSize", "lineHeight", "letterSpacing"].some((seg) =>
      token.path.includes(seg),
    );
    return `${n}.${isText ? "sp" : "dp"}`;
  },
});

// iOS/Android: wrap font family / font style strings as native string literals.
// Idempotent + non-transitive so values are not double-quoted on repeated passes.
StyleDictionary.registerTransform({
  name: "mmt/string/quote",
  type: "value",
  transitive: false,
  filter: (token) =>
    ["fontFamily", "fontStyle"].includes(typeOf(token)) && typeof valueOf(token) === "string",
  transform: (token) => {
    const v = `${valueOf(token)}`;
    return /^".*"$/.test(v) ? v : `"${v}"`;
  },
});

const sd = new StyleDictionary({
  source: ["tokens/tokens.json"],
  preprocessors: ["tokens-studio", "mmt/rename-negative"],
  expand: { typesMap: true },
  platforms: {
    "web-css": {
      transforms: ["attribute/cti", "mmt/fontWeight/number", "name/kebab", "fontFamily/css"],
      buildPath: "dist/web/",
      files: [{ destination: "tokens.css", format: "css/variables" }],
    },
    "web-js": {
      transforms: ["attribute/cti", "mmt/fontWeight/number", "name/camel"],
      buildPath: "dist/web/",
      files: [
        { destination: "tokens.ts", format: "javascript/esm", options: { minify: true } },
      ],
    },
    ios: {
      transforms: [
        "attribute/cti",
        "name/camel",
        "mmt/fontWeight/number",
        "mmt/dimension/unitless",
        "mmt/string/quote",
      ],
      buildPath: "dist/ios/",
      files: [
        {
          destination: "Tokens.swift",
          format: "ios-swift/enum.swift",
          options: { className: "Tokens", import: ["SwiftUI"] },
        },
      ],
    },
    android: {
      transforms: [
        "attribute/cti",
        "name/camel",
        "mmt/fontWeight/number",
        "mmt/dimension/compose",
        "mmt/string/quote",
      ],
      buildPath: "dist/android/",
      files: [
        {
          destination: "Tokens.kt",
          format: "compose/object",
          options: {
            className: "Tokens",
            packageName: "ai.mmt.tokens",
          },
        },
      ],
    },
  },
});

await sd.cleanAllPlatforms();
await sd.buildAllPlatforms();
