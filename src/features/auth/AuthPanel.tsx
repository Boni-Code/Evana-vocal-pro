import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { authApi, DEMO_AUTH_CODE, isUsingLocalAuthFallback, type AuthUser } from "./authApi";
import {
  emailConfirmationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  type EmailConfirmationFormValues,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
  type SignInFormValues,
} from "./authSchemas";

type AuthView = "sign-in" | "forgot-password" | "reset-password" | "confirm-email";
type StatusState = "idle" | "loading" | "success" | "error";

interface AuthPanelProps {
  initialView?: AuthView;
  initialEmail?: string;
  onAuthenticated?: (user: AuthUser) => void;
  onToast?: (message: string, type?: "success" | "error" | "info") => void;
}

function AlertBox({ type, message }: { type: "success" | "error" | "info"; message: string }) {
  const styles = {
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    error: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    info: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  };

  return (
    <div className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${styles[type]}`} role="status">
      {type === "success" ? <CheckCircle2 className="mt-0.5 h-4 w-4" /> : <AlertCircle className="mt-0.5 h-4 w-4" />}
      <span className="leading-relaxed">{message}</span>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-rose-300">{message}</p>;
}

function SubmitButton({ children, isLoading }: { children: string; isLoading: boolean }) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:from-violet-600 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export default function AuthPanel({
  initialView = "sign-in",
  initialEmail = "",
  onAuthenticated,
  onToast,
}: AuthPanelProps) {
  const [view, setView] = useState<AuthView>(initialView);
  const [status, setStatus] = useState<StatusState>("idle");
  const [message, setMessage] = useState("");
  const [emailContext, setEmailContext] = useState(initialEmail);
  const [showPassword, setShowPassword] = useState(false);

  const isLoading = status === "loading";

  const notify = (msg: string, type: "success" | "error" | "info" = "info") => {
    setMessage(msg);
    setStatus(type === "error" ? "error" : type === "success" ? "success" : "idle");
    onToast?.(msg, type);
  };

  const signInForm = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: emailContext, password: "", rememberMe: true },
    mode: "onBlur",
  });

  const forgotForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: emailContext },
    mode: "onBlur",
  });

  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: emailContext, code: "", password: "", confirmPassword: "" },
    mode: "onBlur",
  });

  const confirmForm = useForm<EmailConfirmationFormValues>({
    resolver: zodResolver(emailConfirmationSchema),
    defaultValues: { email: emailContext, code: "" },
    mode: "onBlur",
  });

  const goTo = (next: AuthView, email?: string) => {
    setView(next);
    setStatus("idle");
    setMessage("");
    if (email) {
      setEmailContext(email);
      signInForm.setValue("email", email);
      forgotForm.setValue("email", email);
      resetForm.setValue("email", email);
      confirmForm.setValue("email", email);
    }
  };

  const submitSignIn = signInForm.handleSubmit(async (values) => {
    setStatus("loading");
    setMessage("");
    try {
      const response = await authApi.signIn(values);
      notify(response.message || "Signed in successfully", "success");
      if (response.data) onAuthenticated?.(response.data);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Sign-in failed", "error");
    }
  });

  const submitForgot = forgotForm.handleSubmit(async (values) => {
    setStatus("loading");
    setMessage("");
    try {
      const response = await authApi.requestPasswordReset(values);
      notify(response.message || "Reset code sent to your email", "success");
      goTo("reset-password", values.email);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not send reset code", "error");
    }
  });

  const submitReset = resetForm.handleSubmit(async (values) => {
    setStatus("loading");
    setMessage("");
    try {
      const response = await authApi.resetPassword(values);
      notify(response.message || "Password reset successfully", "success");
      goTo("sign-in", values.email);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not reset password", "error");
    }
  });

  const submitConfirmEmail = confirmForm.handleSubmit(async (values) => {
    setStatus("loading");
    setMessage("");
    try {
      const response = await authApi.confirmEmail(values);
      notify(response.message || "Email confirmed successfully", "success");
      if (response.data) onAuthenticated?.(response.data);
      else goTo("sign-in", values.email);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Email confirmation failed", "error");
    }
  });

  const resendCode = async () => {
    const email = confirmForm.getValues("email") || resetForm.getValues("email") || emailContext;
    if (!email) {
      notify("Enter your email address first", "error");
      return;
    }
    setStatus("loading");
    try {
      const response = await authApi.resendEmailCode(email);
      notify(response.message || "New code sent", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not resend code", "error");
    }
  };

  const fillDemoCode = () => {
    if (view === "confirm-email") {
      confirmForm.setValue("code", DEMO_AUTH_CODE, { shouldDirty: true, shouldValidate: true });
    }
    if (view === "reset-password") {
      resetForm.setValue("code", DEMO_AUTH_CODE, { shouldDirty: true, shouldValidate: true });
    }
    notify(`Demo code ${DEMO_AUTH_CODE} filled. In production this code must come from AWS SES/SNS.`, "info");
  };

  return (
    <section className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-[#13131a]/95 p-6 text-white shadow-2xl shadow-violet-500/10 backdrop-blur-xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
          {view === "sign-in" && <LockKeyhole className="h-5 w-5" />}
          {view === "forgot-password" && <KeyRound className="h-5 w-5" />}
          {view === "reset-password" && <ShieldCheck className="h-5 w-5" />}
          {view === "confirm-email" && <Mail className="h-5 w-5" />}
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-violet-300">Evana vocal pro</p>
          <h1 className="text-xl font-black tracking-tight">
            {view === "sign-in" && "Secure Sign In"}
            {view === "forgot-password" && "Forgot Password"}
            {view === "reset-password" && "Reset Password"}
            {view === "confirm-email" && "Confirm Email"}
          </h1>
        </div>
      </div>

      {message && <div className="mb-4"><AlertBox type={status === "error" ? "error" : status === "success" ? "success" : "info"} message={message} /></div>}

      {isUsingLocalAuthFallback && (view === "confirm-email" || view === "reset-password") && (
        <div className="mb-4">
          <AlertBox
            type="info"
            message={`Preview/demo mode is active. No real email is sent here. Use demo OTP ${DEMO_AUTH_CODE}, or configure VITE_API_BASE_URL to connect AWS email delivery.`}
          />
        </div>
      )}

      {view === "sign-in" && (
        <form className="space-y-4" onSubmit={(event) => void submitSignIn(event)} noValidate>
          <div>
            <label htmlFor="signin-email" className="mb-1.5 block text-xs font-bold text-white/60">Email</label>
            <input id="signin-email" type="email" autoComplete="email" {...signInForm.register("email")} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm outline-none transition focus:border-violet-500/60" placeholder="you@example.com" />
            <FieldError message={signInForm.formState.errors.email?.message} />
          </div>

          <div>
            <label htmlFor="signin-password" className="mb-1.5 block text-xs font-bold text-white/60">Password</label>
            <div className="relative">
              <input id="signin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" {...signInForm.register("password")} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 pr-11 text-sm outline-none transition focus:border-violet-500/60" placeholder="Enter your password" />
              <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <FieldError message={signInForm.formState.errors.password?.message} />
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <label className="flex items-center gap-2 text-white/60">
              <input type="checkbox" {...signInForm.register("rememberMe")} className="accent-violet-500" />
              Remember me
            </label>
            <button type="button" onClick={() => goTo("forgot-password", signInForm.getValues("email"))} className="font-bold text-violet-300 hover:text-violet-200">Forgot password?</button>
          </div>

          <SubmitButton isLoading={isLoading}>Sign In</SubmitButton>
          <button type="button" onClick={() => goTo("confirm-email", signInForm.getValues("email"))} className="w-full text-center text-xs font-bold text-white/50 hover:text-white">Have a verification code?</button>
        </form>
      )}

      {view === "forgot-password" && (
        <form className="space-y-4" onSubmit={(event) => void submitForgot(event)} noValidate>
          <p className="text-sm leading-relaxed text-white/60">Enter your account email. Your Python/AWS backend can send an OTP or reset link to this address.</p>
          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-bold text-white/60">Email</label>
            <input id="forgot-email" type="email" autoComplete="email" {...forgotForm.register("email")} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm outline-none transition focus:border-violet-500/60" placeholder="you@example.com" />
            <FieldError message={forgotForm.formState.errors.email?.message} />
          </div>
          <SubmitButton isLoading={isLoading}>Send Reset Code</SubmitButton>
          <button type="button" onClick={() => goTo("sign-in", forgotForm.getValues("email"))} className="inline-flex items-center gap-2 text-xs font-bold text-white/50 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Back to sign in</button>
        </form>
      )}

      {view === "reset-password" && (
        <form className="space-y-4" onSubmit={(event) => void submitReset(event)} noValidate>
          <div>
            <label htmlFor="reset-email" className="mb-1.5 block text-xs font-bold text-white/60">Email</label>
            <input id="reset-email" type="email" autoComplete="email" {...resetForm.register("email")} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm outline-none transition focus:border-violet-500/60" placeholder="you@example.com" />
            <FieldError message={resetForm.formState.errors.email?.message} />
          </div>
          <div>
            <label htmlFor="reset-code" className="mb-1.5 block text-xs font-bold text-white/60">6-digit OTP</label>
            <input id="reset-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} {...resetForm.register("code")} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-center text-lg font-black tracking-[0.35em] outline-none transition focus:border-violet-500/60" placeholder="000000" />
            <FieldError message={resetForm.formState.errors.code?.message} />
          </div>
          <div>
            <label htmlFor="reset-password" className="mb-1.5 block text-xs font-bold text-white/60">New password</label>
            <input id="reset-password" type={showPassword ? "text" : "password"} autoComplete="new-password" {...resetForm.register("password")} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm outline-none transition focus:border-violet-500/60" placeholder="12+ chars, A-z, number, symbol" />
            <FieldError message={resetForm.formState.errors.password?.message} />
          </div>
          <div>
            <label htmlFor="reset-confirm" className="mb-1.5 block text-xs font-bold text-white/60">Confirm password</label>
            <input id="reset-confirm" type={showPassword ? "text" : "password"} autoComplete="new-password" {...resetForm.register("confirmPassword")} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm outline-none transition focus:border-violet-500/60" placeholder="Repeat your new password" />
            <FieldError message={resetForm.formState.errors.confirmPassword?.message} />
          </div>
          <div className="flex items-center justify-between gap-3 text-xs">
            <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="font-bold text-white/50 hover:text-white">{showPassword ? "Hide" : "Show"} password</button>
            <div className="flex items-center gap-3">
              {isUsingLocalAuthFallback && (
                <button type="button" onClick={fillDemoCode} className="font-bold text-emerald-300 hover:text-emerald-200">Use {DEMO_AUTH_CODE}</button>
              )}
              <button type="button" onClick={() => void resendCode()} className="font-bold text-violet-300 hover:text-violet-200">Resend code</button>
            </div>
          </div>
          <SubmitButton isLoading={isLoading}>Reset Password</SubmitButton>
        </form>
      )}

      {view === "confirm-email" && (
        <form className="space-y-4" onSubmit={(event) => void submitConfirmEmail(event)} noValidate>
          <p className="text-sm leading-relaxed text-white/60">Enter the 6-digit verification code sent to your email after registration. If no email arrives, press Resend code.</p>
          <div>
            <label htmlFor="confirm-email" className="mb-1.5 block text-xs font-bold text-white/60">Email</label>
            <input id="confirm-email" type="email" autoComplete="email" {...confirmForm.register("email")} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm outline-none transition focus:border-violet-500/60" placeholder="you@example.com" />
            <FieldError message={confirmForm.formState.errors.email?.message} />
          </div>
          <div>
            <label htmlFor="confirm-code" className="mb-1.5 block text-xs font-bold text-white/60">Verification code</label>
            <input id="confirm-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} {...confirmForm.register("code")} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-center text-lg font-black tracking-[0.35em] outline-none transition focus:border-violet-500/60" placeholder="000000" />
            <FieldError message={confirmForm.formState.errors.code?.message} />
          </div>
          <div className="flex items-center justify-between gap-3 text-xs">
            <button type="button" onClick={() => goTo("sign-in", confirmForm.getValues("email"))} className="inline-flex items-center gap-2 font-bold text-white/50 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Sign in</button>
            <div className="flex items-center gap-3">
              {isUsingLocalAuthFallback && (
                <button type="button" onClick={fillDemoCode} className="font-bold text-emerald-300 hover:text-emerald-200">Use {DEMO_AUTH_CODE}</button>
              )}
              <button type="button" onClick={() => void resendCode()} className="font-bold text-violet-300 hover:text-violet-200">Resend code</button>
            </div>
          </div>
          <SubmitButton isLoading={isLoading}>Confirm Email</SubmitButton>
        </form>
      )}
    </section>
  );
}
