/**
 * Thin typed access to React's experimental View Transition API.
 *
 * `ViewTransition` and `addTransitionType` ship only on the experimental
 * React channel and are not yet in `@types/react`, so we surface them here
 * with local types. On unsupported browsers React degrades gracefully.
 */
import * as React from "react";

type ViewTransitionClass =
  | "none"
  | "auto"
  | string
  | Record<string, string>;

export interface ViewTransitionProps {
  name?: string;
  default?: ViewTransitionClass;
  enter?: ViewTransitionClass;
  exit?: ViewTransitionClass;
  share?: ViewTransitionClass;
  update?: ViewTransitionClass;
  children?: React.ReactNode;
}

const ReactAny = React as unknown as {
  ViewTransition?: React.ComponentType<ViewTransitionProps>;
  addTransitionType?: (type: string) => void;
};

/** Falls back to a plain fragment when the API is unavailable. */
export const ViewTransition: React.ComponentType<ViewTransitionProps> =
  ReactAny.ViewTransition ??
  (({ children }: ViewTransitionProps) =>
    React.createElement(React.Fragment, null, children));

export const addTransitionType: (type: string) => void =
  ReactAny.addTransitionType ?? (() => {});

export const supportsViewTransitions =
  typeof document !== "undefined" &&
  typeof (document as Document & { startViewTransition?: unknown })
    .startViewTransition === "function";
