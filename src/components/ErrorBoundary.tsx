/**
 * ============================================================================
 * Evana vocal pro — GLOBAL ERROR BOUNDARY
 * ============================================================================
 * Catches all React render-time errors anywhere in the component tree.
 * Prevents the dreaded "white screen of death" by showing a polished
 * fallback UI with diagnostics, recovery options, and bug-report export.
 *
 * Usage:
 *   <ErrorBoundary>
 *     <App />
 *   </ErrorBoundary>
 * ============================================================================
 */

import { Component, type ErrorInfo, type ReactNode } from "react";
import { logger } from "@/utils/logger";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  /** Reset the boundary when these prop values change (e.g. route changes) */
  resetKeys?: unknown[];
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
  recoveryAttempts: number;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    errorInfo: null,
    errorId: "",
    recoveryAttempts: 0,
  };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: `err_${Math.random().toString(36).slice(2, 11)}_${Date.now()}`,
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });

    // Log to our structured telemetry
    logger.fatal("react.errorBoundary", error, {
      componentStack: errorInfo.componentStack,
      errorId: this.state.errorId,
    });

    // Optional callback for parent
    this.props.onError?.(error, errorInfo);
  }

  override componentDidUpdate(prevProps: ErrorBoundaryProps) {
    // Reset boundary when resetKeys change (e.g., user navigates away)
    if (this.state.hasError && this.props.resetKeys) {
      const keysChanged = this.props.resetKeys.some(
        (key, idx) => key !== prevProps.resetKeys?.[idx]
      );
      if (keysChanged) {
        this.reset();
      }
    }
  }

  reset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: "",
      recoveryAttempts: this.state.recoveryAttempts + 1,
    });
  };

  hardReload = () => {
    window.location.reload();
  };

  copyDiagnostics = async () => {
    const diagnostics = {
      errorId: this.state.errorId,
      message: this.state.error?.message,
      stack: this.state.error?.stack,
      componentStack: this.state.errorInfo?.componentStack,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      recentLogs: logger.getRecent(),
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(diagnostics, null, 2));
      alert("✅ Diagnostics copied to clipboard. Send this to support.");
    } catch {
      // Clipboard API blocked — show diagnostics in console
      // eslint-disable-next-line no-console
      console.log("DIAGNOSTICS:", diagnostics);
      alert("⚠️ Could not copy. Check browser console for diagnostics.");
    }
  };

  override render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    // Custom fallback render prop
    if (this.props.fallback && this.state.error) {
      return this.props.fallback(this.state.error, this.reset);
    }

    // Default polished fallback UI
    const { error, errorId, recoveryAttempts } = this.state;
    const isDev = import.meta.env.DEV;

    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(ellipse at top, #1a1a2e 0%, #0a0a0f 50%, #000000 100%)",
          color: "#ffffff",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div
          style={{
            maxWidth: "560px",
            width: "100%",
            background: "rgba(20, 20, 30, 0.85)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(239, 68, 68, 0.25)",
            borderRadius: "24px",
            padding: "40px 32px",
            boxShadow: "0 25px 50px -12px rgba(239, 68, 68, 0.18)",
          }}
        >
          {/* Icon */}
          <div
            style={{
              width: "72px",
              height: "72px",
              margin: "0 auto 24px",
              borderRadius: "20px",
              background: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 12px 32px rgba(239, 68, 68, 0.4)",
            }}
          >
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>

          {/* Heading */}
          <h1
            style={{
              fontSize: "24px",
              fontWeight: 800,
              textAlign: "center",
              marginBottom: "8px",
              letterSpacing: "-0.02em",
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              fontSize: "13px",
              color: "rgba(255, 255, 255, 0.55)",
              textAlign: "center",
              marginBottom: "28px",
              lineHeight: 1.6,
            }}
          >
            We hit an unexpected error and stopped this view to keep your data
            safe. You can recover below — your work is auto-saved.
          </p>

          {/* Error info card */}
          <div
            style={{
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              borderRadius: "12px",
              padding: "16px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                fontSize: "10px",
                fontWeight: 700,
                color: "#fca5a5",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                marginBottom: "6px",
              }}
            >
              Error
            </div>
            <div
              style={{
                fontSize: "13px",
                color: "#fecaca",
                fontFamily:
                  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                wordBreak: "break-word",
                marginBottom: "8px",
              }}
            >
              {error?.message || "Unknown error"}
            </div>
            <div
              style={{
                fontSize: "10px",
                color: "rgba(252, 165, 165, 0.6)",
                fontFamily:
                  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
              }}
            >
              ID: {errorId}
            </div>
          </div>

          {/* Stack trace (dev only) */}
          {isDev && error?.stack && (
            <details
              style={{
                marginBottom: "20px",
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "12px",
                padding: "12px",
              }}
            >
              <summary
                style={{
                  cursor: "pointer",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "rgba(255, 255, 255, 0.6)",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                Stack trace (dev only)
              </summary>
              <pre
                style={{
                  marginTop: "12px",
                  fontSize: "11px",
                  lineHeight: 1.6,
                  color: "rgba(255, 255, 255, 0.7)",
                  overflowX: "auto",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {error.stack}
              </pre>
            </details>
          )}

          {/* Recovery actions */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button
              onClick={this.reset}
              style={{
                width: "100%",
                padding: "14px",
                background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
                color: "white",
                border: "none",
                borderRadius: "12px",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 8px 16px rgba(139, 92, 246, 0.3)",
                transition: "transform 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              Try Again
            </button>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={this.hardReload}
                style={{
                  flex: 1,
                  padding: "12px",
                  background: "rgba(255, 255, 255, 0.06)",
                  color: "white",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "12px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Reload App
              </button>
              <button
                onClick={() => void this.copyDiagnostics()}
                style={{
                  flex: 1,
                  padding: "12px",
                  background: "rgba(255, 255, 255, 0.06)",
                  color: "white",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "12px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Copy Diagnostics
              </button>
            </div>
          </div>

          {recoveryAttempts > 0 && (
            <div
              style={{
                marginTop: "16px",
                fontSize: "10px",
                color: "rgba(255, 255, 255, 0.4)",
                textAlign: "center",
              }}
            >
              Recovery attempts: {recoveryAttempts}
            </div>
          )}
        </div>
      </div>
    );
  }
}
