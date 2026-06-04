import { graph } from "../graph/model";
import type { PreviewMode } from "../state/atlas";

interface MastheadProps {
  query: string;
  onQuery: (value: string) => void;
  matchCount: number;
  preview: PreviewMode;
  onTogglePreview: () => void;
}

export function Masthead({
  query,
  onQuery,
  matchCount,
  preview,
  onTogglePreview,
}: MastheadProps) {
  return (
    <header className="masthead">
      <div className="masthead__brand">
        <p className="masthead__kicker">Design Token Atlas</p>
        <h1 className="masthead__title">
          MMT.AI <em>Prism</em>
        </h1>
        <p className="masthead__meta">
          <b>{graph.meta.tokenCount}</b> color tokens · <b>{graph.meta.roleCount}</b>{" "}
          roles · <b>{graph.meta.darkOverrides}</b> with a distinct dark value
        </p>
      </div>

      <div className="toolbar">
        <label className="search">
          <svg
            className="search__icon"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden
          >
            <circle cx="6" cy="6" r="4.4" stroke="currentColor" strokeWidth="1.3" />
            <path
              d="m9.4 9.4 3 3"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
          <input
            className="search__input"
            type="search"
            value={query}
            placeholder="Search tokens"
            onChange={(event) => onQuery(event.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
          {query.trim() !== "" && (
            <span className="search__count">{matchCount}</span>
          )}
        </label>

        <div className="seg-toggle" role="group" aria-label="Preview mode">
          <button
            type="button"
            className="seg-toggle__btn"
            data-active={preview === "light"}
            onClick={() => {
              if (preview !== "light") onTogglePreview();
            }}
          >
            Light
          </button>
          <button
            type="button"
            className="seg-toggle__btn"
            data-active={preview === "dark"}
            onClick={() => {
              if (preview !== "dark") onTogglePreview();
            }}
          >
            Dark
          </button>
        </div>
      </div>
    </header>
  );
}
