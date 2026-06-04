import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// React Flow base styles first, so our global overrides always win.
import "@xyflow/react/dist/style.css";

import "@fontsource/fraunces/300.css";
import "@fontsource/fraunces/300-italic.css";
import "@fontsource/fraunces/400.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";

import "./styles/global.css";
import "./styles/inspector.css";
import "./styles/transitions.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
