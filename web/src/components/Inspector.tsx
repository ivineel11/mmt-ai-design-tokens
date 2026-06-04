import { useAtlas } from "../state/atlas";
import { nodeById } from "../graph/model";
import { ViewTransition } from "../motion/view-transition";
import type { ColorValue } from "../types";

function ValueRow({ label, value }: { label: string; value: ColorValue }) {
  return (
    <div className="insp-value">
      <div className="insp-value__chip">
        <span style={{ background: value.rgba }} />
      </div>
      <div className="insp-value__body">
        <div className="insp-value__label">{label}</div>
        <div className="insp-value__hex">{value.hex}</div>
        <div className="insp-value__rgba">{value.rgba}</div>
      </div>
      <div className="insp-value__alpha">
        a {value.alpha.toFixed(2)}
      </div>
    </div>
  );
}

export function Inspector() {
  const { selectedId, preview, selectToken } = useAtlas();
  if (!selectedId) return null;
  const token = nodeById.get(selectedId);
  if (!token || token.kind !== "token") return null;

  const active = preview === "light" ? token.light! : token.dark!;
  const role = nodeById.get(`role:${token.role}`);
  const family = nodeById.get(`family:${token.role}/${token.family}`);

  return (
    <ViewTransition enter="insp-in" exit="insp-out" default="none">
      <aside className="inspector" aria-label="Token details">
        <header className="inspector__head">
          <div className="inspector__crumbs">
            {role?.label} <span>/</span> {family?.label}
          </div>
          <button
            className="inspector__close"
            onClick={() => selectToken(null)}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <ViewTransition name="inspector-hero">
          <div
            className="inspector__hero"
            style={{ background: active.rgba }}
            data-preview={preview}
          >
            <div className="inspector__hero-grain" />
          </div>
        </ViewTransition>

        <div className="inspector__name">{token.cssVar}</div>
        <div className="inspector__sub">
          {token.darkOverridden ? (
            <span className="inspector__badge">distinct dark value</span>
          ) : (
            <span className="inspector__badge insp--muted">shared light + dark</span>
          )}
        </div>

        <div className="inspector__values">
          <ValueRow label="Light" value={token.light!} />
          <ValueRow label="Dark" value={token.dark!} />
        </div>

        <footer className="inspector__foot">
          <span>Polaris · @shopify/polaris-tokens</span>
        </footer>
      </aside>
    </ViewTransition>
  );
}
