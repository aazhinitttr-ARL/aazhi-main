import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Lock, Mail, ChevronRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { apiFetch, setAuthToken } from "@/lib/api";
import { toast } from "sonner";
import { writeAuditLog } from "@/lib/audit-logger";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "CMS Login — Aazhi Research Laboratory" },
      { name: "description", content: "ARL Content Management System Login Panel" },
    ],
  }),
  component: Login,
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  const { error: errorParam } = Route.useSearch() as { error?: string };

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isForgot, setIsForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (errorParam === "expired") {
      toast.error("Session Expired: Please log in again.");
    } else if (errorParam === "unauthorized") {
      toast.error("Access Denied: You are not authorized to access the ARL CMS.");
    } else if (errorParam === "disabled") {
      toast.error("Access Denied: Your account is disabled. Please contact the administrator.");
    }
  }, [errorParam]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setFormError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await apiFetch<{ token: string; user: any }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      if (error || !data) {
        const message = error || "Invalid email or password.";
        setFormError(message);
        toast.error(message);
        return;
      }

      setAuthToken(data.token);
      toast.success("Successfully logged in!");

      writeAuditLog(
        "Login Successful",
        "auth",
        data.user?.id || trimmedEmail,
        `User logged in: ${trimmedEmail}`
      );

      setTimeout(() => {
        window.location.href = "/admin";
      }, 800);
    } catch (err: any) {
      const message = err?.message || "An unexpected error occurred.";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedResetEmail = resetEmail.trim();
    if (!EMAIL_REGEX.test(trimmedResetEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: trimmedResetEmail }),
      });

      if (error) throw new Error(error);

      toast.success("Recovery email sent! Please check your inbox.");
      writeAuditLog(
        "Password Recovery Requested",
        "auth",
        "unauthenticated",
        `Password recovery email triggered for: ${trimmedResetEmail}`
      );
      setIsForgot(false);
      setResetEmail("");
    } catch (err: any) {
      const message = err?.message || "Failed to send recovery email.";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#FAF9F8] px-4 py-10 font-sans text-[#111111] antialiased">
      {/* Subtle Ambient Burgundy/Rose Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Soft radial glows */}
        <div className="absolute -left-24 top-1/4 h-[420px] w-[420px] rounded-full bg-[#561C24]/[0.05] blur-3xl" />
        <div className="absolute -right-24 bottom-1/4 h-[420px] w-[420px] rounded-full bg-[#E8D8C4]/[0.28] blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#561C24]/[0.03] blur-3xl" />

        {/* Restrained ambient wave ribbons */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.07]"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M-120 560 C 220 420, 480 640, 820 480 C 1100 350, 1280 470, 1560 360"
            stroke="#561C24"
            strokeWidth="120"
            strokeLinecap="round"
          />
          <path
            d="M-100 660 C 260 540, 560 720, 920 560 C 1180 445, 1340 530, 1580 440"
            stroke="#C7B7A3"
            strokeWidth="80"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-[460px] rounded-[24px] border border-[#561C24]/12 bg-white/82 p-8 sm:p-10 shadow-[0_24px_60px_-15px_rgba(86,28,36,0.10),0_4px_20px_-4px_rgba(17,17,17,0.05)] backdrop-blur-xl">
        {/* Card Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <h1 className="text-[20px] sm:text-[22px] font-bold uppercase tracking-tight text-[#111111]">
            ARL CMS LOGIN
          </h1>
          <p className="mt-1.5 text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#5C5557]">
            AAZHI RESEARCH LABORATORY WEBSITE MANAGER
          </p>
        </div>

        {!isForgot ? (
          <>
            {/* Email & Password Form */}
            <form onSubmit={handleEmailLogin} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#111111]"
                >
                  Email Address
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5557]">
                    <Mail className="h-4 w-4 stroke-[1.75]" />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="name@domain.com"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-[#D6CFD1] bg-[#F5F3F4]/80 py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#111111] placeholder:text-[#5C5557]/65 outline-none transition-all focus:border-[#561C24] focus:bg-white focus:ring-2 focus:ring-[#561C24]/15 disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#111111]"
                >
                  Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5557]">
                    <Lock className="h-4 w-4 stroke-[1.75]" />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="••••••••"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-[#D6CFD1] bg-[#F5F3F4]/80 py-2.5 pl-10 pr-10 text-sm font-medium text-[#111111] placeholder:text-[#5C5557]/65 outline-none transition-all focus:border-[#561C24] focus:bg-white focus:ring-2 focus:ring-[#561C24]/15 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    disabled={loading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#5C5557] transition-colors hover:text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#561C24]/25"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 stroke-[1.75]" />
                    ) : (
                      <Eye className="h-4 w-4 stroke-[1.75]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Inline Error Message */}
              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#8B1E2D]"
                >
                  {formError}
                </p>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#561C24] px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white shadow-[0_8px_20px_-6px_rgba(86,28,36,0.45)] transition-all hover:bg-[#6D2932] active:bg-[#3F1218] disabled:pointer-events-none disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Login</span>
                      <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Footer Link */}
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsForgot(true);
                  setFormError(null);
                }}
                disabled={loading}
                className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.08em] text-[#561C24] underline-offset-4 transition-colors hover:text-[#6D2932] hover:underline disabled:opacity-50"
              >
                Forgot Password?
              </button>
            </div>
          </>
        ) : (
          /* Inline Password Recovery View */
          <form onSubmit={handleForgotPassword} noValidate className="space-y-4">
            <div className="space-y-1 text-center">
              <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-[#111111]">
                Recover Password
              </h2>
              <p className="text-xs leading-relaxed text-[#5C5557]">
                Enter your registered email address to receive a password recovery link.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reset-email"
                className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#111111]"
              >
                Email Address
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C5557]">
                  <Mail className="h-4 w-4 stroke-[1.75]" />
                </span>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={resetEmail}
                  onChange={(e) => {
                    setResetEmail(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="name@domain.com"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-[#D6CFD1] bg-[#F5F3F4]/80 py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#111111] placeholder:text-[#5C5557]/65 outline-none transition-all focus:border-[#561C24] focus:bg-white focus:ring-2 focus:ring-[#561C24]/15 disabled:opacity-60"
                />
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-[#8B1E2D]">
                {formError}
              </p>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsForgot(false);
                  setFormError(null);
                }}
                disabled={loading}
                className="flex-1 cursor-pointer rounded-full border border-[#D6CFD1] bg-white/80 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#111111] transition-colors hover:bg-[#F5F3F4] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#561C24] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#6D2932] active:bg-[#3F1218] disabled:pointer-events-none disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <span>Send Link</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
