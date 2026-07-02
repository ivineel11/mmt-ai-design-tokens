import { NAV } from "./nav";
import { PanelLeftCloseIcon, SearchIcon } from "./primitives";

const SIDEBAR_STORAGE_KEY = "mmt-docs-sidebar-expanded";

export function readSidebarExpanded(): boolean {
  try {
    const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (stored === null) return true;
    return stored === "true";
  } catch {
    return true;
  }
}

export function writeSidebarExpanded(expanded: boolean) {
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(expanded));
  } catch {
    /* ignore quota / private mode */
  }
}

export function Sidebar({
  query,
  onQuery,
  activeId,
  onNavigate,
  expanded,
  onToggle,
}: {
  query: string;
  onQuery: (v: string) => void;
  activeId: string;
  onNavigate: (id: string) => void;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <aside className="docs-sidebar" aria-hidden={!expanded}>
      <div className="docs-sidebar-header">
        <div className="docs-brand">
          <span>
            MMT.ai
            <div className="docs-brand-sub">Design Tokens</div>
          </span>
        </div>
        <button
          type="button"
          className="docs-sidebar-toggle"
          onClick={onToggle}
          aria-label="Collapse sidebar"
          aria-expanded={expanded}
        >
          <PanelLeftCloseIcon />
        </button>
      </div>

      <div className="docs-search">
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search tokens…"
          aria-label="Search tokens"
          spellCheck={false}
        />
      </div>

      <nav className="docs-nav" aria-label="Token sections">
        {NAV.map((item) => {
          const selfActive =
            activeId === item.id ||
            (item.subs?.some((s) => s.id === activeId) ?? false);
          return (
            <div className="docs-nav-group" key={item.id}>
              <button
                type="button"
                className={
                  "docs-nav-link" + (selfActive && !item.subs ? " is-active" : "")
                }
                onClick={() => onNavigate(item.subs ? item.subs[0].id : item.id)}
                aria-current={selfActive ? "true" : undefined}
              >
                <span>{item.label}</span>
              </button>
              {item.subs?.map((sub) => (
                <button
                  type="button"
                  key={sub.id}
                  className={
                    "docs-nav-link docs-nav-sub" +
                    (activeId === sub.id ? " is-active" : "")
                  }
                  onClick={() => onNavigate(sub.id)}
                >
                  <span>{sub.label}</span>
                </button>
              ))}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
