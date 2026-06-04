import ELK from "elkjs/lib/elk.bundled.js";
import type { Edge, Node } from "@xyflow/react";
import type { GraphNode, NodeKind } from "../types";

const elk = new ELK();

/** Render dimensions per node kind (must match the CSS node sizes). */
export const NODE_SIZE: Record<NodeKind, { width: number; height: number }> = {
  root: { width: 230, height: 96 },
  role: { width: 196, height: 64 },
  family: { width: 168, height: 52 },
  token: { width: 232, height: 118 },
};

const ELK_OPTIONS = {
  "elk.algorithm": "layered",
  "elk.direction": "RIGHT",
  "elk.layered.spacing.nodeNodeBetweenLayers": "120",
  "elk.spacing.nodeNode": "26",
  "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
  "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
  "elk.layered.crossingMinimization.semiInteractive": "true",
  "elk.edgeRouting": "SPLINES",
};

export interface RFNodeData extends Record<string, unknown> {
  model: GraphNode;
}

export type RFNode = Node<RFNodeData>;

export interface LayoutInput {
  nodes: GraphNode[];
  edges: { id: string; source: string; target: string }[];
}

export interface LayoutResult {
  nodes: RFNode[];
  edges: Edge[];
}

/**
 * Run ELK's layered algorithm over the currently-visible subset and map the
 * result into React Flow nodes + edges. Left-to-right: root -> role -> family
 * -> token, so the graph reads like a horizontal star chart.
 */
export async function layoutGraph({
  nodes,
  edges,
}: LayoutInput): Promise<LayoutResult> {
  const elkGraph = {
    id: "root",
    layoutOptions: ELK_OPTIONS,
    children: nodes.map((node) => ({
      id: node.id,
      ...NODE_SIZE[node.kind],
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      sources: [edge.source],
      targets: [edge.target],
    })),
  };

  const laidOut = await elk.layout(elkGraph);
  const positions = new Map<string, { x: number; y: number }>();
  for (const child of laidOut.children ?? []) {
    positions.set(child.id, { x: child.x ?? 0, y: child.y ?? 0 });
  }

  const rfNodes: RFNode[] = nodes.map((node) => ({
    id: node.id,
    type: node.kind,
    position: positions.get(node.id) ?? { x: 0, y: 0 },
    data: { model: node },
    draggable: false,
    // Selectable so React Flow keeps pointer events enabled; interaction is
    // handled centrally via onNodeClick (custom node styling ignores .selected).
    selectable: true,
  }));

  const rfEdges: Edge[] = edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: "constellation",
  }));

  return { nodes: rfNodes, edges: rfEdges };
}
