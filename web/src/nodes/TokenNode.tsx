import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { RFNodeData } from "../layout/elk";
import { useAtlas } from "../state/atlas";
import { FlowHandles, Swatch } from "./parts";

function TokenNodeBase({ data }: NodeProps & { data: RFNodeData }) {
  const { model } = data;
  const { selectedId, highlight, highlightActive, matches, query, preview } =
    useAtlas();

  const isSelected = selectedId === model.id;
  const lit = highlight.has(model.id);
  const isMatch = matches.has(model.id);
  const dimByHighlight = highlightActive && !lit;
  const dimBySearch = query.length > 0 && !isMatch;
  const dimmed = dimByHighlight || dimBySearch;

  return (
    <div
      className={[
        "node",
        "node-token",
        dimmed ? "is-dimmed" : "",
        isSelected ? "is-selected" : "",
        isMatch ? "is-match" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <FlowHandles source={false} />
      <div className="node-token__name" title={model.cssVar}>
        <span className="dim">color-</span>
        {model.label}
      </div>
      <div className="node-token__swatches">
        <Swatch color={model.light!} label="Light" active={preview === "light"} />
        <Swatch color={model.dark!} label="Dark" active={preview === "dark"} />
      </div>
      <div className="node-token__hex">
        <span>{model.light!.hex}</span>
        <span>{model.dark!.hex}</span>
      </div>
      {model.darkOverridden && <span className="node-token__delta">+ dark</span>}
    </div>
  );
}

export const TokenNode = memo(TokenNodeBase);
