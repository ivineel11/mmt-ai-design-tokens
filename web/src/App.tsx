import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";

import { graph, nodeById, ancestorPath } from "./graph/model";
import { layoutGraph, type RFNode } from "./layout/elk";
import { nodeTypes } from "./nodes";
import { AtlasContext, type PreviewMode } from "./state/atlas";
import { addTransitionType } from "./motion/view-transition";
import { Inspector } from "./components/Inspector";
import { Masthead } from "./components/Masthead";

function computeVisible(collapsed: Set<string>) {
  const hidden = new Set<string>();
  for (const node of graph.nodes) {
    let parent = node.parentId;
    while (parent) {
      if (collapsed.has(parent)) {
        hidden.add(node.id);
        break;
      }
      parent = nodeById.get(parent)?.parentId ?? null;
    }
  }
  const nodes = graph.nodes.filter((n) => !hidden.has(n.id));
  const visibleIds = new Set(nodes.map((n) => n.id));
  const edges = graph.edges.filter(
    (e) => visibleIds.has(e.source) && visibleIds.has(e.target),
  );
  return { nodes, edges };
}

function AtlasApp() {
  const { fitView } = useReactFlow();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // Start with every role collapsed: a clean root + role constellation that
  // the explorer expands to drill into families and token leaves.
  const [collapsed, setCollapsed] = useState<Set<string>>(
    () => new Set(graph.nodes.filter((n) => n.kind === "role").map((n) => n.id)),
  );
  const [preview, setPreview] = useState<PreviewMode>("light");
  const [query, setQuery] = useState("");

  const [rfNodes, setRfNodes] = useState<RFNode[]>([]);
  const [rfEdges, setRfEdges] = useState<Edge[]>([]);
  const [ready, setReady] = useState(false);

  // While searching, expand the whole tree so matches are reachable; restore
  // the role-collapsed view when the query clears.
  const effectiveCollapsed = useMemo(
    () => (query.trim() ? new Set<string>() : collapsed),
    [query, collapsed],
  );

  // Re-run ELK only when the visible structure changes (collapse/expand).
  useEffect(() => {
    let cancelled = false;
    const { nodes, edges } = computeVisible(effectiveCollapsed);
    layoutGraph({ nodes, edges }).then((laid) => {
      if (cancelled) return;
      setRfNodes(laid.nodes);
      setRfEdges(laid.edges);
      setReady(true);
      requestAnimationFrame(() =>
        fitView({ padding: 0.18, duration: 600, maxZoom: 1.1 }),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [effectiveCollapsed, fitView]);

  // Search matches (token leaves only).
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const set = new Set<string>();
    if (!q) return set;
    for (const node of graph.nodes) {
      if (node.kind !== "token") continue;
      const hay = `${node.tokenName} ${node.cssVar} ${node.role} ${node.family}`.toLowerCase();
      if (hay.includes(q)) set.add(node.id);
    }
    return set;
  }, [query]);

  // Zoom to matches as the query changes.
  useEffect(() => {
    if (!ready || matches.size === 0) return;
    const targets = rfNodes.filter((n) => matches.has(n.id));
    if (targets.length === 0) return;
    const id = requestAnimationFrame(() =>
      fitView({ nodes: targets, padding: 0.3, duration: 500, maxZoom: 1.4 }),
    );
    return () => cancelAnimationFrame(id);
  }, [matches, ready, rfNodes, fitView]);

  const activeFocus = hoveredId ?? selectedId;
  const highlight = useMemo(() => {
    if (!activeFocus) return new Set<string>();
    return new Set(ancestorPath(activeFocus));
  }, [activeFocus]);
  const highlightActive = highlight.size > 0;

  const selectToken = useCallback((id: string | null) => {
    startTransition(() => {
      addTransitionType("select-token");
      setSelectedId(id);
    });
  }, []);

  const hoverNode = useCallback((id: string | null) => {
    setHoveredId(id);
  }, []);

  const toggleCollapse = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const onNodeClick = useCallback(
    (_event: ReactMouseEvent, node: Node) => {
      const model = nodeById.get(node.id);
      if (!model) return;
      if (model.kind === "token") selectToken(node.id);
      else if (model.kind === "role" || model.kind === "family")
        toggleCollapse(node.id);
    },
    [selectToken, toggleCollapse],
  );

  const onNodeMouseEnter = useCallback(
    (_event: ReactMouseEvent, node: Node) => setHoveredId(node.id),
    [],
  );
  const onNodeMouseLeave = useCallback(() => setHoveredId(null), []);

  const togglePreview = useCallback(() => {
    startTransition(() => {
      addTransitionType("theme-flip");
      setPreview((p) => (p === "light" ? "dark" : "light"));
    });
  }, []);

  // Decorate edges with lit / dimmed classes (cheap, no re-layout).
  const displayEdges = useMemo(
    () =>
      rfEdges.map((edge) => {
        const lit = highlight.has(edge.source) && highlight.has(edge.target);
        const dimmed = highlightActive && !lit;
        return {
          ...edge,
          className: lit ? "is-lit" : dimmed ? "is-dimmed" : "",
        };
      }),
    [rfEdges, highlight, highlightActive],
  );

  const atlas = useMemo(
    () => ({
      selectedId,
      hoveredId,
      highlight,
      highlightActive,
      collapsed: effectiveCollapsed,
      preview,
      query: query.trim().toLowerCase(),
      matches,
      selectToken,
      hoverNode,
      toggleCollapse,
    }),
    [
      selectedId,
      hoveredId,
      highlight,
      highlightActive,
      effectiveCollapsed,
      preview,
      query,
      matches,
      selectToken,
      hoverNode,
      toggleCollapse,
    ],
  );

  return (
    <AtlasContext.Provider value={atlas}>
      <div className="app-shell">
        <ReactFlow
          nodes={rfNodes}
          edges={displayEdges}
          nodeTypes={nodeTypes}
          onNodeClick={onNodeClick}
          onNodeMouseEnter={onNodeMouseEnter}
          onNodeMouseLeave={onNodeMouseLeave}
          onPaneClick={() => selectToken(null)}
          minZoom={0.15}
          maxZoom={2.4}
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
          nodesConnectable={false}
          selectNodesOnDrag={false}
          elementsSelectable
          defaultEdgeOptions={{ type: "default" }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={34}
            size={1.1}
            color="rgba(150,174,224,0.16)"
          />
          <Controls showInteractive={false} />
        </ReactFlow>

        {!ready && <div className="canvas-status">Charting the atlas…</div>}

        <Masthead
          query={query}
          onQuery={setQuery}
          matchCount={matches.size}
          preview={preview}
          onTogglePreview={togglePreview}
        />

        {selectedId && <Inspector />}
      </div>
    </AtlasContext.Provider>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <AtlasApp />
    </ReactFlowProvider>
  );
}
