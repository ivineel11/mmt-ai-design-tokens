import { Handle, Position } from "@xyflow/react";
import type { ColorValue } from "../types";

/** Invisible handles so ELK-positioned edges attach left -> right. */
export function FlowHandles({
  source = true,
  target = true,
}: {
  source?: boolean;
  target?: boolean;
}) {
  return (
    <>
      {target && <Handle type="target" position={Position.Left} isConnectable={false} />}
      {source && <Handle type="source" position={Position.Right} isConnectable={false} />}
    </>
  );
}

const ROLE_HUE: Record<string, string> = {
  bg: "var(--hue-bg)",
  text: "var(--hue-text)",
  border: "var(--hue-border)",
  icon: "var(--hue-icon)",
};

export function roleHue(role?: string): string {
  if (!role) return "var(--hue-default)";
  return ROLE_HUE[role] ?? "var(--hue-default)";
}

export function Swatch({
  color,
  label,
  active,
}: {
  color: ColorValue;
  label: string;
  active: boolean;
}) {
  return (
    <div
      className="swatch"
      style={
        active
          ? { outline: "1.5px solid var(--starlight)", outlineOffset: "1px" }
          : undefined
      }
    >
      <div className="swatch__fill" style={{ background: color.rgba }} />
      <span className="swatch__tag">{label}</span>
    </div>
  );
}
