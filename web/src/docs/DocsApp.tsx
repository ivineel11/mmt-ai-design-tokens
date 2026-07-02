import { useEffect, useMemo, useState } from "react";
import {
  readSidebarExpanded,
  Sidebar,
  writeSidebarExpanded,
} from "./Sidebar";
import { MenuIcon } from "./primitives";
import { ALL_ANCHORS } from "./nav";
import {
  ColorSections,
  FontFamilySection,
  FontSizeSection,
  FontWeightSection,
  LetterSpacingSection,
  LineHeightSection,
  RadiusSection,
  SizingSection,
  SpacingSection,
  TypographySections,
} from "./sections";
import { tokenCounts } from "./tokens-data";

function useScrollSpy(query: string): string {
  const [active, setActive] = useState<string>(ALL_ANCHORS[0]);

  useEffect(() => {
    const els = ALL_ANCHORS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-12% 0px -78% 0px", threshold: 0 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [query]);

  return active;
}

export function DocsApp() {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(readSidebarExpanded);
  const activeId = useScrollSpy(query);

  const toggleSidebar = () => {
    setSidebarExpanded((expanded) => {
      const next = !expanded;
      writeSidebarExpanded(next);
      return next;
    });
  };

  const navigate = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
    }
    setMenuOpen(false);
  };

  // Jump to a section from the URL hash on first load.
  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (id && document.getElementById(id)) {
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({ block: "start" }),
      );
    }
  }, []);

  const stats = useMemo(
    () => [
      { label: "Palettes", value: tokenCounts.palettes },
      { label: "Swatches", value: tokenCounts.paletteSwatches },
      { label: "Semantic colors", value: tokenCounts.semanticColors },
      { label: "Type styles", value: tokenCounts.typography },
      { label: "Spacing steps", value: tokenCounts.spacing },
    ],
    [],
  );

  return (
    <div
      className={
        "docs" +
        (menuOpen ? " is-open" : "") +
        (sidebarExpanded ? "" : " is-sidebar-collapsed")
      }
    >
      <button
        type="button"
        className="docs-menu-toggle"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        <MenuIcon />
      </button>
      <button
        type="button"
        className="docs-sidebar-expand"
        onClick={toggleSidebar}
        aria-label="Expand sidebar"
        aria-hidden={sidebarExpanded}
        tabIndex={sidebarExpanded ? -1 : 0}
      >
        <MenuIcon />
      </button>
      {menuOpen && (
        <div className="docs-scrim" onClick={() => setMenuOpen(false)} aria-hidden />
      )}

      <Sidebar
        query={query}
        onQuery={setQuery}
        activeId={activeId}
        onNavigate={navigate}
        expanded={sidebarExpanded}
        onToggle={toggleSidebar}
      />

      <main className="docs-main">
        <div className="docs-content">
          <header className="docs-hero">
            <h1>Design Tokens</h1>
            <p>
              The complete MMT.ai design token reference — color, typography,
              spacing, radius, and sizing. Every value here is generated from{" "}
              <span style={{ fontFamily: "var(--docs-mono)", fontSize: "0.9em" }}>
                tokens/tokens.json
              </span>{" "}
              via Style Dictionary. This page is built from those same semantic
              tokens.
            </p>
            <div className="docs-stats">
              {stats.map((s) => (
                <div className="docs-stat" key={s.label}>
                  <b>{s.value}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </header>

          <ColorSections query={query} />
          <TypographySections query={query} />
          <SpacingSection query={query} />
          <RadiusSection query={query} />
          <SizingSection query={query} />
          <FontFamilySection query={query} />
          <FontWeightSection query={query} />
          <FontSizeSection query={query} />
          <LineHeightSection query={query} />
          <LetterSpacingSection query={query} />

          <NoResults query={query} />
        </div>
      </main>
    </div>
  );
}

/** Shown when a search matches nothing across every section. */
function NoResults({ query }: { query: string }) {
  const [hasResults, setHasResults] = useState(true);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setHasResults(document.querySelectorAll(".docs-section").length > 0);
    });
    return () => cancelAnimationFrame(id);
  }, [query]);

  if (query.trim() === "" || hasResults) return null;
  return (
    <div className="docs-empty">
      No tokens match “{query}”. Try a token name like{" "}
      <code>bg-fill</code> or a value like <code>#294DFF</code>.
    </div>
  );
}
