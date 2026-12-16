

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Lock, Mail, ChevronRight, Compass, Eye, EyeOff } from "lucide-react";
import { apiFetch, setAuthToken } from "@/lib/api";
import { toast } from "sonner";
import { writeAuditLog } from "@/lib/audit-logger";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "CMS Login — Aazhi Research Laboratory" },
      { name: "description", content: "ARL Content Management System Login Panel" }
    ]
  }),
  component: Login
});

function Login() {
  const { error: errorParam } = Route.useSearch() as { error?: string };

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isForgot, setIsForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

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
    setLoading(true);
    try {
      const { data, error } = await apiFetch<{ token: string; user: any }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (error || !data) {
        toast.error(error || "Invalid email or password");
        return;
      }

      setAuthToken(data.token);
      toast.success("Successfully logged in!");

      writeAuditLog("Login Successful", "auth", data.user?.id || email, `User logged in: ${email}`);

      setTimeout(() => {
        window.location.href = "/admin";
      }, 800);

    } catch (err: any) {
      toast.error(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: resetEmail }),
      });

      if (error) throw new Error(error);

      toast.success("Recovery email sent! Please check your inbox.");
      writeAuditLog("Password Recovery Requested", "auth", "unauthenticated", `Password recovery email triggered for: ${resetEmail}`);
      setIsForgot(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to send recovery email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 text-slate-100 px-4 font-sans select-none">
      <div className="max-w-md w-full bg-slate-950 p-8 rounded-2xl border border-slate-800 shadow-2xl space-y-6">

        {/* Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-500 mb-2">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-black tracking-tight text-white uppercase font-mono">ARL CMS LOGIN</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest">Aazhi Research Laboratory Website Manager</p>
        </div>

        {!isForgot ? (
          <>
            {/* Email Form */}
            <form onSubmit={handleEmailLogin} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 pl-10 text-white outline-none focus:border-teal-500 transition-all font-semibold font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Password</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 pl-10 pr-10 text-white outline-none focus:border-teal-500 transition-all font-semibold font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-40"
              >
                Login <ChevronRight className="h-4 w-4" />
              </button>
            </form>

            {/* Forgot Link */}
            <div className="text-center pt-2">
              <button
                onClick={() => setIsForgot(true)}
                disabled={loading}
                className="text-[10px] text-teal-500 hover:text-teal-400 font-bold uppercase tracking-wider transition cursor-pointer select-none"
              >
                Forgot Password?
              </button>
            </div>
          </>
        ) : (
          /* Forgot Password View */
          <form onSubmit={handleForgotPassword} className="space-y-4 text-xs">
            <div className="space-y-2">
              <h2 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">Recover Password</h2>
              <p className="text-[10px] text-slate-400 leading-relaxed font-sans normal-case">
                Enter your registered email address. We will send you a password recovery link to reset your password.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@domain.com"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 pl-10 text-white outline-none focus:border-teal-500 transition-all font-semibold font-sans"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsForgot(false)}
                disabled={loading}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-40"
              >
                Send Reset Link
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
