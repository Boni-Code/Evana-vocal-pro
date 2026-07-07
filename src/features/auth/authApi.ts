import { logger } from "@/utils/logger";
import type {
  EmailConfirmationFormValues,
  ForgotPasswordFormValues,
  ResetPasswordFormValues,
  SignInFormValues,
} from "./authSchemas";

const RAW_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = RAW_API_BASE_URL ?? "/api";
const AUTH_TIMEOUT_MS = 15_000;
export const DEMO_AUTH_CODE = "123456";

// In this Arena/web-preview environment there is usually no Python/AWS backend
// mounted at /api. If no backend URL is configured, use a safe local demo flow
// so the UI remains testable instead of showing a raw network error.
const USE_LOCAL_AUTH_FALLBACK = !RAW_API_BASE_URL || import.meta.env.VITE_AUTH_MOCK === "true";
export const isUsingLocalAuthFallback = USE_LOCAL_AUTH_FALLBACK;

export interface AuthApiResponse<T = unknown> {
  ok: boolean;
  message: string;
  data?: T;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName?: string;
  accessToken?: string;
}

class AuthApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
  }
}

function friendlyNetworkError(error: unknown): AuthApiError {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return new AuthApiError("You appear to be offline. Check your internet connection and try again.", 0);
  }

  if (error instanceof DOMException && error.name === "AbortError") {
    return new AuthApiError("The authentication server took too long to respond. Please try again.", 408);
  }

  if (error instanceof TypeError) {
    return new AuthApiError(
      "Network connection failed. If you are in preview mode, configure VITE_API_BASE_URL or enable the local demo fallback.",
      0
    );
  }

  return error instanceof AuthApiError ? error : new AuthApiError("Authentication request failed.", 0);
}

function makeDemoUser(email: string): AuthUser {
  return {
    id: `demo_${btoa(email).replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`,
    email,
    displayName: email.split("@")[0] || "Evana vocal pro User",
    accessToken: "demo_access_token_frontend_only",
  };
}

async function localAuthFallback<T>(path: string, payload: unknown): Promise<AuthApiResponse<T>> {
  await new Promise((resolve) => setTimeout(resolve, 550));

  const record = payload as Record<string, unknown>;
  const email = typeof record.email === "string" ? record.email : "demo@aivocalpro.local";

  logger.warn("auth.api.localFallback", {
    path,
    reason: "No VITE_API_BASE_URL configured",
  });

  if (path === "/auth/login") {
    return {
      ok: true,
      message: "Demo sign-in successful. Connect VITE_API_BASE_URL for production auth.",
      data: makeDemoUser(email) as T,
    };
  }

  if (path === "/auth/email/confirm") {
    return {
      ok: true,
      message: "Demo email confirmation successful.",
      data: makeDemoUser(email) as T,
    };
  }

  if (path === "/auth/password/forgot") {
    return {
      ok: true,
      message: `Demo reset code generated: ${DEMO_AUTH_CODE}`,
      data: undefined as T,
    };
  }

  if (path === "/auth/password/reset") {
    return {
      ok: true,
      message: "Demo password reset successful. You can now sign in.",
      data: undefined as T,
    };
  }

  if (path === "/auth/email/resend-code") {
    return {
      ok: true,
      message: `Demo verification code: ${DEMO_AUTH_CODE}`,
      data: undefined as T,
    };
  }

  return { ok: true, message: "Demo request completed.", data: undefined as T };
}

async function parseResponse<T>(response: Response): Promise<AuthApiResponse<T>> {
  const contentType = response.headers.get("content-type") ?? "";
  const body = contentType.includes("application/json")
    ? ((await response.json()) as Partial<AuthApiResponse<T>>)
    : { message: await response.text() };

  if (!response.ok) {
    throw new AuthApiError(body.message || "Authentication request failed", response.status);
  }

  return {
    ok: true,
    message: body.message || "Success",
    data: body.data as T,
  };
}

async function authFetch<T>(path: string, payload: unknown): Promise<AuthApiResponse<T>> {
  if (USE_LOCAL_AUTH_FALLBACK) {
    return localAuthFallback<T>(path, payload);
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      signal: controller.signal,
      body: JSON.stringify(payload),
    });

    return await parseResponse<T>(response);
  } catch (error) {
    const mappedError = friendlyNetworkError(error);
    logger.error("auth.api.failed", mappedError, {
      path,
      apiBaseUrl: API_BASE_URL,
      status: mappedError.status,
    });
    throw mappedError;
  } finally {
    window.clearTimeout(timeout);
  }
}

export const authApi = {
  signIn(values: SignInFormValues) {
    return authFetch<AuthUser>("/auth/login", values);
  },

  requestPasswordReset(values: ForgotPasswordFormValues) {
    return authFetch("/auth/password/forgot", values);
  },

  resetPassword(values: ResetPasswordFormValues) {
    return authFetch("/auth/password/reset", values);
  },

  confirmEmail(values: EmailConfirmationFormValues) {
    return authFetch<AuthUser>("/auth/email/confirm", values);
  },

  resendEmailCode(email: string) {
    return authFetch("/auth/email/resend-code", { email });
  },
};
