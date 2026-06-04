import rawGraph from "../data/graph.json";
import type { GraphNode, TokenGraph } from "../types";

export const graph = rawGraph as unknown as TokenGraph;

export const nodeById = new Map<string, GraphNode>(
  graph.nodes.map((node) => [node.id, node]),
);

export const childrenByParent = new Map<string, GraphNode[]>();
for (const node of graph.nodes) {
  if (!node.parentId) continue;
  const list = childrenByParent.get(node.parentId) ?? [];
  list.push(node);
  childrenByParent.set(node.parentId, list);
}

export const rootNode = graph.nodes.find((n) => n.kind === "root")!;
export const tokenNodes = graph.nodes.filter((n) => n.kind === "token");

/** Walk from a node up to (and including) the root. */
export function ancestorPath(id: string): string[] {
  const path: string[] = [];
  let current = nodeById.get(id);
  while (current) {
    path.push(current.id);
    current = current.parentId ? nodeById.get(current.parentId) : undefined;
  }
  return path;
}

/** Edge id helper matching the build script convention. */
export function edgeId(source: string, target: string): string {
  return `${source}__${target}`;
}

/** All descendant token leaves under a node. */
export function descendantTokens(id: string): GraphNode[] {
  const out: GraphNode[] = [];
  const stack = [...(childrenByParent.get(id) ?? [])];
  while (stack.length) {
    const node = stack.pop()!;
    if (node.kind === "token") out.push(node);
    else stack.push(...(childrenByParent.get(node.id) ?? []));
  }
  return out;
}
