import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { RFNodeData } from "../layout/elk";
import { FlowHandles } from "./parts";
import { graph } from "../graph/model";

function RootNodeBase({ data }: NodeProps & { data: RFNodeData }) {
  const { model } = data;
  return (
    <div className="node node-root">
      <span className="node-root__star" />
      <div className="node-root__label">{model.label}</div>
      <div className="node-root__sub">
        {graph.meta.tokenCount} tokens / v{graph.meta.version}
      </div>
      <FlowHandles target={false} />
    </div>
  );
}

export const RootNode = memo(RootNodeBase);
