import type { CSSProperties } from "react";
import { CopyButton, SectionHeader, useCopy } from "./primitives";
import {
  borderRadiusScale,
  cssVarFromName,
  experimentalColors,
  fontFamilyRows,
  fontSizeScale,
  fontWeightRows,
  iconSizeScale,
  letterSpacingScale,
  lineHeightScale,
  primitivePalettes,
  semanticColorGroups,
  semanticIconScale,
  semanticRadiusScale,
  spacingScale,
  typographyCategories,
  type ColorTokenRow,
  type ScaleRow,
  type TypographyRow,
} from "./tokens-data";

const SAMPLE = "The quick brown fox jumps over the lazy dog";

const norm = (q: string) => q.trim().toLowerCase();
const hit = (q: string, ...vals: string[]) =>
  q === "" || vals.some((v) => v.toLowerCase().includes(q));

const serifFor = (family: string) =>
  family.toLowerCase().includes("ivy")
    ? "var(--docs-serif)"
    : 'var(--font-stack-avenir, "avenir-lt-pro", sans-serif)';

/* ------------------------------------------------------------------ Color */

function ColorSwatch({ row }: { row: ColorTokenRow }) {
  const cssVar = cssVarFromName(row.name);
  const [copied, copy] = useCopy();
  const step = row.name.split(".").pop() ?? "";
  return (
    <button
      type="button"
      className="docs-swatch"
      onClick={() => copy(row.value)}
      title={`${cssVar} · ${row.value}${copied ? " (copied)" : ""}`}
    >
      <span
        className="docs-swatch-chip"
        style={{ background: row.value }}
        aria-hidden
      />
      <span className="docs-swatch-meta">
        <span className="docs-swatch-step">{step}</span>
        <span className="docs-swatch-hex">{copied ? "copied!" : row.value}</span>
      </span>
    </button>
  );
}

function SemanticColorTable({ rows }: { rows: ColorTokenRow[] }) {
  return (
    <div className="docs-table-wrap">
      <table className="docs-table">
      <thead>
        <tr>
          <th className="docs-cell-preview" aria-label="Preview" />
          <th>Token</th>
          <th>Mapped to</th>
          <th className="docs-copy-cell" aria-label="Copy" />
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const cssVar = cssVarFromName(row.name);
          return (
            <tr key={row.name}>
              <td className="docs-cell-preview">
                <span
                  className="docs-swatch-chip docs-cell-swatch"
                  style={{ background: row.value }}
                  aria-hidden
                />
              </td>
              <td>
                <span className="docs-token-name">{cssVar}</span>
              </td>
              <td>
                <span
                  className="docs-token-value"
                  style={row.isGradient ? { whiteSpace: "normal" } : undefined}
                  title={row.value}
                >
                  {row.mapped ?? row.value}
                </span>
              </td>
              <td className="docs-copy-cell">
                <CopyButton value={`var(${cssVar})`} label={cssVar} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
    </div>
  );
}

export function ColorSections({ query }: { query: string }) {
  const q = norm(query);

  const palettes = primitivePalettes
    .map((p) => ({
      ...p,
      steps: p.steps.filter((s) => hit(q, s.name, s.value, p.name)),
    }))
    .filter((p) => p.steps.length > 0);

  const semantic = semanticColorGroups
    .map((g) => ({
      ...g,
      rows: g.rows.filter((r) =>
        hit(q, r.name, r.value, r.mapped ?? "", cssVarFromName(r.name)),
      ),
    }))
    .filter((g) => g.rows.length > 0);

  const experimental = experimentalColors.filter((r) =>
    hit(q, r.name, r.value, r.mapped ?? "", cssVarFromName(r.name)),
  );

  return (
    <>
      {palettes.length > 0 && (
        <section className="docs-section" id="color-palettes">
          <SectionHeader
            id="color-palettes"
            title="Primitive Color Palettes"
            description="Raw color scales — 12 palettes with steps 0/50–950. Primitives are the source values; consume semantic tokens in product code. Click any swatch to copy its value."
          />
          {palettes.map((p) => (
            <div className="docs-palette" key={p.name}>
              <div className="docs-palette-name">{p.name}</div>
              <div className="docs-swatch-row">
                {p.steps.map((s) => (
                  <ColorSwatch row={s} key={s.name} />
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {semantic.length > 0 && (
        <section className="docs-section" id="color-semantic">
          <SectionHeader
            id="color-semantic"
            title="Semantic Colors"
            description="Role-based color tokens grouped by background, text, border, and icon. These describe intent and are the recommended API for product code. AI tokens resolve to CSS gradients."
          />
          {semantic.map((g) => (
            <div key={g.id}>
              <div className="docs-subhead">{g.title}</div>
              <SemanticColorTable rows={g.rows} />
            </div>
          ))}
        </section>
      )}

      {experimental.length > 0 && (
        <section className="docs-section" id="color-experimental">
          <SectionHeader
            id="color-experimental"
            title="Expressive Colors"
            description="Expressive palettes offer a wider range of colors. Although their use varies, they can be useful for displaying data or highlighting important areas in the UI."
          />
          <SemanticColorTable rows={experimental} />
        </section>
      )}
    </>
  );
}

/* -------------------------------------------------------------- Typography */

function TypeRow({ row }: { row: TypographyRow }) {
  const { font } = row;
  const style: CSSProperties = {
    fontFamily: serifFor(font.fontFamily),
    fontWeight: font.fontWeight,
    fontSize: font.fontSize,
    lineHeight: font.lineHeight,
    letterSpacing: font.letterSpacing,
    fontStyle: font.fontStyle as CSSProperties["fontStyle"],
  };
  const specs = [
    font.fontSize,
    `lh ${font.lineHeight}`,
    `wght ${font.fontWeight}`,
    font.letterSpacing ? `ls ${font.letterSpacing}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="docs-type-row">
      <div className="docs-type-sample" style={style}>
        {SAMPLE}
      </div>
      <div className="docs-type-meta">
        <span className="docs-token-name">{row.name}</span>
        <span className="docs-type-specs">{specs}</span>
      </div>
    </div>
  );
}

const TYPE_DESC: Record<string, string> = {
  display: "Largest expressive type. IvyPresto Headline, with 2px tracking.",
  headline: "High-impact headings in IvyPresto Headline italic pairs.",
  title: "Section and card titles. lg/md offer both Avenir and IvyPresto cuts.",
  body: "Reading text across four weights (roman, medium, heavy, black).",
  label: "Compact UI text for controls, chips, and captions.",
};

export function TypographySections({ query }: { query: string }) {
  const q = norm(query);
  const cats = typographyCategories
    .map((c) => ({
      ...c,
      rows: c.rows.filter((r) => hit(q, r.name)),
    }))
    .filter((c) => c.rows.length > 0);

  return (
    <>
      {cats.map((c) => (
        <section className="docs-section" id={`type-${c.id}`} key={c.id}>
          <SectionHeader
            id={`type-${c.id}`}
            title={`${c.title} Type`}
            description={TYPE_DESC[c.id]}
          />
          <div>
            {c.rows.map((r) => (
              <TypeRow row={r} key={r.name} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

/* ------------------------------------------------------------ Spec scales */

const px = (v: string) => parseFloat(v);

export function SpacingSection({ query }: { query: string }) {
  const q = norm(query);
  const rows = spacingScale.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  if (rows.length === 0) return null;
  return (
    <section className="docs-section" id="spacing">
      <SectionHeader
        id="spacing"
        title="Spacing"
        description="Primitive spacing scale for padding, gap, and margin. Includes negative values for optical adjustments."
      />
      <ScaleTable
        rows={rows}
        sample={(r) => (
          <div
            className="docs-spec-bar"
            style={{ width: Math.max(Math.abs(px(r.value)), 2) }}
          />
        )}
      />
    </section>
  );
}

export function RadiusSection({ query }: { query: string }) {
  const q = norm(query);
  const semantic = semanticRadiusScale.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  const primitive = borderRadiusScale.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  if (semantic.length === 0 && primitive.length === 0) return null;

  const radiusSample = (r: ScaleRow) => {
    const radius = Math.min(px(r.value), 28);
    return (
      <div
        className="docs-spec-box"
        style={{ borderRadius: radius, borderBottomRightRadius: radius }}
      />
    );
  };

  return (
    <section className="docs-section" id="radius">
      <SectionHeader
        id="radius"
        title="Radius"
        description="Corner radius tokens. Semantic t-shirt sizes map to primitive pixel values."
      />
      {semantic.length > 0 && (
        <>
          <div className="docs-subhead">Semantic</div>
          <ScaleTable rows={semantic} sample={radiusSample} />
        </>
      )}
      {primitive.length > 0 && (
        <>
          <div className="docs-subhead">Primitive</div>
          <ScaleTable rows={primitive} sample={radiusSample} />
        </>
      )}
    </section>
  );
}

export function SizingSection({ query }: { query: string }) {
  const q = norm(query);
  const semantic = semanticIconScale.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  const primitive = iconSizeScale.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  if (semantic.length === 0 && primitive.length === 0) return null;

  const iconSample = (r: ScaleRow) => {
    const size = Math.min(px(r.value), 56);
    return (
      <div
        className="docs-spec-icon"
        style={{ width: size, height: size }}
      />
    );
  };

  return (
    <section className="docs-section" id="sizing">
      <SectionHeader
        id="sizing"
        title="Icon Size"
        description="Icon sizing scale. Semantic t-shirt sizes map to primitive pixel values."
      />
      {semantic.length > 0 && (
        <>
          <div className="docs-subhead">Semantic</div>
          <ScaleTable rows={semantic} sample={iconSample} />
        </>
      )}
      {primitive.length > 0 && (
        <>
          <div className="docs-subhead">Primitive</div>
          <ScaleTable rows={primitive} sample={iconSample} />
        </>
      )}
    </section>
  );
}

/* ---------------------------------------------------------- Font scales */

function ScaleTable({
  rows,
  sample,
}: {
  rows: ScaleRow[];
  sample?: (r: ScaleRow) => React.ReactNode;
}) {
  return (
    <div className="docs-table-wrap">
      <table className="docs-table">
      <thead>
        <tr>
          <th>Token</th>
          <th>Value</th>
          {sample ? <th>Preview</th> : null}
          <th className="docs-copy-cell" aria-label="Copy" />
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const cssVar = cssVarFromName(r.name);
          return (
            <tr key={r.name}>
              <td>
                <span className="docs-token-name">{cssVar}</span>
              </td>
              <td>
                <span className="docs-token-value">{r.value}</span>
              </td>
              {sample ? <td style={{ width: "55%" }}>{sample(r)}</td> : null}
              <td className="docs-copy-cell">
                <CopyButton value={`var(${cssVar})`} label={cssVar} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
    </div>
  );
}

const avenir = 'var(--font-stack-avenir, "avenir-lt-pro", sans-serif)';

export function FontFamilySection({ query }: { query: string }) {
  const q = norm(query);
  const rows = fontFamilyRows.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  if (rows.length === 0) return null;
  return (
    <section className="docs-section" id="font-family">
      <SectionHeader
        id="font-family"
        title="Font Family"
        description="The two type families in the system. IvyPresto Headline for display; Avenir for everything else."
      />
      <ScaleTable
        rows={rows}
        sample={(r) => (
          <span
            style={{
              fontFamily: serifFor(r.value),
              fontSize: 18,
              color: "var(--foreground)",
            }}
          >
            {SAMPLE}
          </span>
        )}
      />
    </section>
  );
}

export function FontWeightSection({ query }: { query: string }) {
  const q = norm(query);
  const rows = fontWeightRows.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  if (rows.length === 0) return null;
  return (
    <section className="docs-section" id="font-weight">
      <SectionHeader
        id="font-weight"
        title="Font Weight"
        description="Weight primitives. Italic variants carry a style flag alongside the numeric weight."
      />
      <ScaleTable
        rows={rows}
        sample={(r) => {
          const weight = parseInt(r.value, 10) || 400;
          const italic = r.value.includes("italic");
          return (
            <span
              style={{
                fontFamily: avenir,
                fontSize: 18,
                fontWeight: weight,
                fontStyle: italic ? "italic" : "normal",
                color: "var(--foreground)",
              }}
            >
              {SAMPLE}
            </span>
          );
        }}
      />
    </section>
  );
}

export function FontSizeSection({ query }: { query: string }) {
  const q = norm(query);
  const rows = fontSizeScale.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  if (rows.length === 0) return null;
  return (
    <section className="docs-section" id="font-size">
      <SectionHeader
        id="font-size"
        title="Font Size"
        description="The full type-size scale, 9px through 65px."
      />
      <ScaleTable
        rows={rows}
        sample={(r) => (
          <span
            style={{
              fontFamily: avenir,
              fontSize: r.value,
              lineHeight: 1.1,
              color: "var(--foreground)",
              display: "inline-block",
              maxWidth: "100%",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              verticalAlign: "middle",
            }}
          >
            {SAMPLE}
          </span>
        )}
      />
    </section>
  );
}

export function LineHeightSection({ query }: { query: string }) {
  const q = norm(query);
  const rows = lineHeightScale.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  if (rows.length === 0) return null;
  return (
    <section className="docs-section" id="line-height">
      <SectionHeader
        id="line-height"
        title="Line Height"
        description="Total line-box heights (the same model as CSS line-height, Figma, and Compose)."
      />
      <ScaleTable rows={rows} />
    </section>
  );
}

export function LetterSpacingSection({ query }: { query: string }) {
  const q = norm(query);
  const rows = letterSpacingScale.filter((r) =>
    hit(q, r.name, r.value, cssVarFromName(r.name)),
  );
  if (rows.length === 0) return null;
  return (
    <section className="docs-section" id="letter-spacing">
      <SectionHeader
        id="letter-spacing"
        title="Letter Spacing"
        description="Tracking primitive applied to display and headline styles."
      />
      <ScaleTable
        rows={rows}
        sample={(r) => (
          <span
            style={{
              fontFamily: "var(--docs-serif)",
              fontSize: 22,
              letterSpacing: r.value,
              color: "var(--foreground)",
            }}
          >
            Ivy Presto Headline
          </span>
        )}
      />
    </section>
  );
}
