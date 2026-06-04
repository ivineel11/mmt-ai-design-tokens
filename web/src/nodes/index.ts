import type { NodeTypes } from "@xyflow/react";
import { RootNode } from "./RootNode";
import { GroupNode } from "./GroupNode";
import { TokenNode } from "./TokenNode";

export const nodeTypes: NodeTypes = {
  root: RootNode,
  role: GroupNode,
  family: GroupNode,
  token: TokenNode,
};
