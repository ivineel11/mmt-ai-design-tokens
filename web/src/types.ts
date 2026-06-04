export type NodeKind = "root" | "role" | "family" | "token";

export interface ColorValue {
  /** Original Polaris value, e.g. "rgba(48, 48, 48, 1)" */
  rgba: string;
  /** Opaque hex, e.g. "#303030" */
  hex: string;
  /** Alpha channel, 0..1 */
  alpha: number;
}

export interface GraphNode {
  id: string;
  kind: NodeKind;
  /** Short, human label rendered on the node. */
  label: string;
  parentId: string | null;
  depth: number;

  /** Group nodes only. */
  childCount?: number;
  /** Role / family slug, present on role, family and token nodes. */
  role?: string;
  family?: string;

  /** Token leaves only. */
  cssVar?: string;
  tokenName?: string;
  light?: ColorValue;
  dark?: ColorValue;
  /** True when the dark theme overrides the light value. */
  darkOverridden?: boolean;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
}

export interface TokenGraph {
  meta: {
    source: string;
    version: string;
    generatedAt: string;
    tokenCount: number;
    roleCount: number;
    familyCount: number;
    darkOverrides: number;
  };
  nodes: GraphNode[];
  edges: GraphEdge[];
}
