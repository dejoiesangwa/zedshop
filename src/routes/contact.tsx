import { createFileRoute, useSearch } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Mail, Phone, MapPin, Send, CheckCircle2, ShieldCheck } from "lucide-react";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact · zedshop" }] }),
  validateSearch: (s: Record<string, unknown>) => ({ type: (s.type as string) === "supplier" ? "supplier" : "contact" }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useT();
  const { type } = useSearch({ from: "/contact" });
  const isSupplier = type === "supplier";
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.from("supplier_inquiries").insert({
      full_name: String(f.get("name") ?? ""),
      whatsapp: String(f.get("phone") ?? ""),
      email: String(f.get("email") ?? ""),
      message: String(f.get("message") ?? ""),
      kind: isSupplier ? "supplier" : "contact",
    });
    if (error) setErr(error.message);
    else { setSent(true); (e.currentTarget as HTMLFormElement).reset(); }
    setBusy(false);
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">{isSupplier ? t("Become a supplier") : t("Talk to us")}</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">{isSupplier ? t("Apply as a supplier") : t("Get in touch")}</h1>
        <p className="mt-3 text-muted-foreground max-w-xl">{isSupplier ? t("Tell us about your products. Approved suppliers get a private chat with our team to start listing.") : t("Whether you'd like to sell with us or have a question about an order — drop us a line.")}</p>
      </section>

      <section className="container-page pb-20 grid lg:grid-cols-[1fr_360px] gap-10 items-start">
        <form onSubmit={onSubmit} className="rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t("Your name")} name="name" required />
            <Field label={t("WhatsApp / Phone")} name="phone" type="tel" required />
          </div>
          <Field label={t("Email")} name="email" type="email" required />
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">{t("Message")} *</span>
            <textarea
              name="message"
              required
              rows={6}
              placeholder={t("Tell us about your products or your question…")}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </label>
          {err && <p className="text-sm text-destructive">{err}</p>}
          {sent && (
            <p className="flex items-center gap-2 text-sm text-primary">
              <CheckCircle2 className="h-4 w-4" /> {t("Thanks! We'll get back to you within 24 hours.")}
            </p>
          )}
          <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 px-6 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors disabled:opacity-50">
            {busy ? t("Sending…") : <>{t("Send message")} <Send className="h-4 w-4" /></>}
          </button>
        </form>

        <aside className="rounded-3xl bg-[var(--cream)] p-6 space-y-5">
          <div>
            <p className="font-display text-lg font-semibold">{t("Contact us")}</p>
            <p className="text-sm text-muted-foreground mt-1">Kigali, Rwanda · Mon–Sat 8am–6pm</p>
          </div>
          <a href="tel:+250788123456" className="flex items-center gap-3 text-sm hover:text-primary">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-background"><Phone className="h-4 w-4 text-primary" /></span>
            +250 788 123 456
          </a>
          <a href="mailto:support@zedshop.app" className="flex items-center gap-3 text-sm hover:text-primary">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-background"><Mail className="h-4 w-4 text-primary" /></span>
            support@zedshop.app
          </a>
          <p className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-background"><MapPin className="h-4 w-4 text-primary" /></span>
            KG 11 Ave, Kigali
          </p>
          <div className="rounded-2xl bg-background p-4 flex items-start gap-2 border border-border">
            <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground">Inquiries are reviewed by our admin team within 24 hours. Suppliers get a private chat once approved.</p>
          </div>
        </aside>
      </section>
      <Footer />
    </div>
  );
}

function Field({ label, name, type = "text", required }: { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}{required && " *"}</span>
      <input
        name={name}
        type={type}
        required={required}
        className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
      />
    </label>
  );
}
