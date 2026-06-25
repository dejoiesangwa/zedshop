import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useState } from "react";
import { updatePassword } from "@/lib/auth";
import { ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set new password · zedshop" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { t } = useT();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const f = new FormData(e.currentTarget);
    const { error } = await updatePassword(String(f.get("password") ?? ""));
    if (error) setErr(error.message);
    else {
      setDone(true);
      setTimeout(() => navigate({ to: "/account" }), 1200);
    }
    setBusy(false);
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page py-16 max-w-md">
        <h1 className="font-display text-4xl font-semibold">{t("Choose a new password")}</h1>
        {done ? (
          <div className="mt-6 rounded-2xl border border-border bg-card p-6 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            <p className="text-sm">{t("Password updated. Redirecting…")}</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-muted-foreground">{t("Choose a new password")} *</span>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </label>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 px-6 text-sm font-medium hover:bg-[var(--primary-glow)] disabled:opacity-50">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{t("Update password")} <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>
        )}
      </section>
      <Footer />
    </div>
  );
}
