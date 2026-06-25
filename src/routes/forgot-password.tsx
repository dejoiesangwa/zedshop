import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useState } from "react";
import { requestPasswordReset } from "@/lib/auth";
import { ArrowRight, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password · zedshop" }] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const f = new FormData(e.currentTarget);
    const { error } = await requestPasswordReset(String(f.get("email") ?? ""));
    if (error) setErr(error.message); else setSent(true);
    setBusy(false);
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page py-16 max-w-md">
        <Link to="/auth" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {t("Back to sign in")}
        </Link>
        <h1 className="mt-4 font-display text-4xl font-semibold">{t("Reset your password")}</h1>
        <p className="mt-2 text-muted-foreground">{t("Enter your email and we'll send you a link to reset it.")}</p>

        {sent ? (
          <div className="mt-8 rounded-2xl border border-border bg-card p-6 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
            <p className="text-sm">{t("Check your email for a reset link.")}</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-muted-foreground">{t("Email")} *</span>
              <input
                name="email"
                type="email"
                required
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </label>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 px-6 text-sm font-medium hover:bg-[var(--primary-glow)] disabled:opacity-50">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{t("Send reset link")} <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>
        )}
      </section>
      <Footer />
    </div>
  );
}
