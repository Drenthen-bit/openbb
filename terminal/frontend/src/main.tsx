import React from "react";
import ReactDOM from "react-dom/client";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "./styles.css";
import App from "./App";
import AuthGate from "./components/AuthGate";
import { DialogHost } from "./components/dialog";
import { WorkspaceProvider } from "./lib/workspace";

async function boot() {
  if (import.meta.env.VITE_STANDALONE === "1") (await import("./standalone/server")).installStandalone();
  ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthGate>
      <WorkspaceProvider>
        <App />
        <DialogHost />
      </WorkspaceProvider>
    </AuthGate>
  </React.StrictMode>,
);
}

boot();
