import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { logger } from "@/utils/logger";

// Install global error handlers (window.error + unhandledRejection)
logger.installGlobalHandlers();

const rootElement = document.getElementById("root");
if (!rootElement) {
  logger.fatal("dom.root.missing", new Error("Root element #root not found in DOM"));
  throw new Error("Root element #root not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);

logger.info("app.boot", { version: "1.0.0" });
