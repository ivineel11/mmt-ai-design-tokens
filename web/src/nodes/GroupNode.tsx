import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { RFNodeData } from "../layout/elk";
import { useAtlas } from "../state/atlas";
import { FlowHandles, roleHue } from "./parts";

function Chevron() {
  return (
    <svg
      className="node-hub__chevron"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
    >
      <path
        d="M2.5 4.5 6 8l3.5-3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GroupNodeBase({ data }: NodeProps & { data: RFNodeData }) {
  const { model } = data;
  const { highlight, highlightActive, collapsed } = useAtlas();

  const isCollapsed = collapsed.has(model.id);
  const lit = highlight.has(model.id);
  const dimmed = highlightActive && !lit;
  const kindClass = model.kind === "role" ? "node-role" : "node-family";

  return (
    <div
      className={[
        "node",
        "node-hub",
        kindClass,
        dimmed ? "is-dimmed" : "",
        lit ? "is-selected-branch" : "",
        isCollapsed ? "is-collapsed" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <FlowHandles />
      <span
        className="node-hub__dot"
        style={{ background: roleHue(model.role), color: roleHue(model.role) }}
      />
      <div className="node-hub__body">
        <div className="node-hub__label">{model.label}</div>
        <div className="node-hub__count">{model.childCount} tokens</div>
      </div>
      {isCollapsed ? (
        <span className="node-hub__collapsed-pill">+{model.childCount}</span>
      ) : (
        <Chevron />
      )}
    </div>
  );
}

export const GroupNode = memo(GroupNodeBase);
