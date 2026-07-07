/**
 * ============================================================================
 * Evana vocal pro — STRUCTURED LOGGER & ERROR TELEMETRY
 * ============================================================================
 * Tags every log with file/line context, severity, and timing data.
 * Outputs developer-friendly grouped logs in dev, JSON-structured in prod.
 *
 * Usage:
 *   import { logger } from "@/utils/logger";
 *   logger.info("user.login", { userId: "abc" });
 *   logger.error("api.fetch.failed", new Error("timeout"), { endpoint: "/v1" });
 * ============================================================================
 */

type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

interface LogContext {
  [key: string]: unknown;
}

interface ErrorReport {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: LogContext;
  error?: {
    name: string;
    message: string;
    stack?: string;
    cause?: unknown;
  };
  meta: {
    url: string;
    userAgent: string;
    appVersion: string;
    sessionId: string;
  };
}

const APP_VERSION = "1.0.0";
const SESSION_ID = `sess_${Math.random().toString(36).slice(2, 11)}_${Date.now()}`;
const isDev = import.meta.env?.DEV ?? false;

const LEVEL_STYLES: Record<LogLevel, string> = {
  debug: "color: #94a3b8; font-weight: bold;",
  info: "color: #38bdf8; font-weight: bold;",
  warn: "color: #f59e0b; font-weight: bold;",
  error: "color: #ef4444; font-weight: bold;",
  fatal: "color: #ffffff; background: #b91c1c; padding: 2px 6px; border-radius: 4px; font-weight: bold;",
};

const LEVEL_ICONS: Record<LogLevel, string> = {
  debug: "🔍",
  info: "ℹ️",
  warn: "⚠️",
  error: "❌",
  fatal: "💀",
};

class Logger {
  private buffer: ErrorReport[] = [];
  private readonly maxBufferSize = 50;

  /**
   * Build a structured log report with full metadata.
   */
  private buildReport(
    level: LogLevel,
    message: string,
    error?: Error,
    context?: LogContext
  ): ErrorReport {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      error: error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
            cause: (error as Error & { cause?: unknown }).cause,
          }
        : undefined,
      meta: {
        url: typeof window !== "undefined" ? window.location.href : "ssr",
        userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "ssr",
        appVersion: APP_VERSION,
        sessionId: SESSION_ID,
      },
    };
  }

  /**
   * Pretty-print to console in development with collapsible groups.
   */
  private printDev(report: ErrorReport) {
    const icon = LEVEL_ICONS[report.level];
    const style = LEVEL_STYLES[report.level];
    const label = `%c${icon} [${report.level.toUpperCase()}] ${report.message}`;

    if (report.level === "error" || report.level === "fatal") {
      console.group(label, style);
      if (report.error) {
        console.error("Error:", report.error.message);
        if (report.error.stack) {
          console.error("Stack trace:\n", report.error.stack);
        }
      }
      if (report.context) {
        console.log("Context:", report.context);
      }
      console.log("Metadata:", report.meta);
      console.groupEnd();
    } else {
      const args: unknown[] = [label, style];
      if (report.context) args.push(report.context);
      // eslint-disable-next-line no-console
      console.log(...args);
    }
  }

  /**
   * Output a JSON-structured log for production telemetry collection.
   */
  private printProd(report: ErrorReport) {
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(report));
  }

  private emit(level: LogLevel, message: string, error?: Error, context?: LogContext) {
    const report = this.buildReport(level, message, error, context);

    // Keep last N reports in memory for debugging
    this.buffer.push(report);
    if (this.buffer.length > this.maxBufferSize) {
      this.buffer.shift();
    }

    if (isDev) {
      this.printDev(report);
    } else {
      this.printProd(report);
    }
  }

  debug(message: string, context?: LogContext) {
    this.emit("debug", message, undefined, context);
  }

  info(message: string, context?: LogContext) {
    this.emit("info", message, undefined, context);
  }

  warn(message: string, context?: LogContext) {
    this.emit("warn", message, undefined, context);
  }

  error(message: string, error?: Error | unknown, context?: LogContext) {
    const err = error instanceof Error ? error : error ? new Error(String(error)) : undefined;
    this.emit("error", message, err, context);
  }

  fatal(message: string, error?: Error | unknown, context?: LogContext) {
    const err = error instanceof Error ? error : error ? new Error(String(error)) : undefined;
    this.emit("fatal", message, err, context);
  }

  /**
   * Get the recent log buffer (useful for crash reports / bug reporting).
   */
  getRecent(): ErrorReport[] {
    return [...this.buffer];
  }

  /**
   * Wire into global window error events.
   */
  installGlobalHandlers() {
    if (typeof window === "undefined") return;

    window.addEventListener("error", (event) => {
      this.error("window.error", event.error ?? new Error(event.message), {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    });

    window.addEventListener("unhandledrejection", (event) => {
      this.error("window.unhandledRejection", event.reason, {
        promise: String(event.promise),
      });
    });
  }
}

export const logger = new Logger();
