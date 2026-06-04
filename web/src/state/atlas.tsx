import { createContext, useContext } from "react";

export type PreviewMode = "light" | "dark";

export interface AtlasState {
  /** Currently inspected token id (or null). */
  selectedId: string | null;
  /** Node currently hovered (or null). */
  hoveredId: string | null;
  /**
   * Ids that should be visually lit (selected/hovered node + its ancestor
   * path). When the set is empty, nothing is dimmed.
   */
  highlight: Set<string>;
  /** Whether any highlight is active (controls dimming of the rest). */
  highlightActive: boolean;
  /** Collapsed group ids - their descendants are hidden. */
  collapsed: Set<string>;
  /** Which swatch the cards + previews emphasize. */
  preview: PreviewMode;
  /** Lowercased search query. */
  query: string;
  /** Token ids matching the active query (empty query => empty set). */
  matches: Set<string>;

  selectToken: (id: string | null) => void;
  hoverNode: (id: string | null) => void;
  toggleCollapse: (id: string) => void;
}

export const AtlasContext = createContext<AtlasState | null>(null);

export function useAtlas(): AtlasState {
  const ctx = useContext(AtlasContext);
  if (!ctx) throw new Error("useAtlas must be used within AtlasContext");
  return ctx;
}
