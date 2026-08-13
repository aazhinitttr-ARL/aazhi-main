import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert, LogOut, ArrowLeft } from "lucide-react";
import { clearAuthToken } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/access-denied")({
  head: () => ({
    meta: [
      { title: "Access Denied — ARL CMS" },
      { name: "robots", content: "noindex" }
    ]
  }),
  component: AccessDenied
});

function AccessDenied() {
  const { reason } = Route.useSearch() as { reason?: string };

  const handleLogout = () => {
    clearAuthToken();
    toast.success("Successfully logged out.");
    window.location.href = "/login";
  };

  const getMessageDetails = () => {
    switch (reason) {
      case "disabled":
        return {
          title: "Account Disabled",
          description: "Your administrator access has been set to inactive. Please contact a Super Administrator to re-enable your account.",
        };
      case "unauthorized":
      default:
        return {
          title: "Access Denied",
          description: "You are not authorized to access the ARL CMS. Only approved email addresses listed by administrators are allowed.",
        };
    }
  };

  const details = getMessageDetails();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 text-slate-100 px-4 select-none font-sans">
      <div className="max-w-md w-full text-center bg-slate-950 p-8 rounded-2xl border border-slate-800 shadow-2xl space-y-6">

        <div className="mx-auto h-16 w-16 bg-red-500/10 rounded-2xl border border-red-500/20 flex items-center justify-center text-red-500">
          <ShieldAlert className="h-9 w-9 animate-pulse" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-black tracking-tight text-white uppercase font-mono">{details.title}</h1>
          <p className="text-xs text-slate-400 leading-relaxed font-sans">{details.description}</p>
        </div>

        <div className="pt-4 flex flex-col gap-3">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Log Out / Change Account
          </button>

          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-bold uppercase tracking-wider transition"
          >
            <ArrowLeft className="h-4 w-4 text-teal-500" /> Back to Landing Page
          </Link>
        </div>
      </div>
    </div>
  );
}
