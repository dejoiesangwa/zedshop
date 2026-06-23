import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, MessageCircle, ShieldCheck, Wallet, CheckCircle2, Loader2, Send, User, Phone, Mail, Pencil } from "lucide-react";

export const Route = createFileRoute("/supplier")({
  head: () => ({
    meta: [
      { title: "Become a supplier · zedshop" },
      { name: "description", content: "Send us your products. We list, sell, ship, and pay you out via Mobile Money." },
    ],
  }),
  component: Supplier,
});

const schema = z.object({
  full_name: z.string().trim().min(2, "Tell us your name").max(80),
  whatsapp: z.string().trim().min(7, "Add a reachable WhatsApp number").max(20),
  email: z.string().trim().email("That email doesn't look right").max(160),
  message: z.string().trim().min(10, "A few words about your products please").max(2000),
});

function Supplier() {
  const [adminWa, setAdminWa] = useState("260970000000");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof z.infer<typeof schema>, string>>>({});

  useEffect(() => {
    supabase.from("app_settings").select("value").eq("key", "admin_whatsapp").maybeSingle()
      .then(({ data }) => { if (data?.value) setAdminWa(data.value); });
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) {
      const errs: typeof errors = {};
      for (const i of parsed.error.issues) errs[i.path[0] as keyof typeof errors] = i.message;
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("supplier_inquiries").insert(parsed.data);
    setSubmitting(false);
    if (error) { setErrors({ message: "Couldn't send. Try again in a moment." }); return; }

    const wa = adminWa.replace(/[^0-9]/g, "");
    const text = `Hi zedshop! I'd like to become a supplier.%0A%0AName: ${encodeURIComponent(parsed.data.full_name)}%0AWhatsApp: ${encodeURIComponent(parsed.data.whatsapp)}%0AEmail: ${encodeURIComponent(parsed.data.email)}%0A%0A${encodeURIComponent(parsed.data.message)}`;
    setSent(true);
    window.open(`https://wa.me/${wa}?text=${text}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="container-page pt-16 pb-12 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-start">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
            For makers · Consignment model
          </span>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl font-semibold leading-[1.05]">
            You make it. <em className="not-italic text-primary">We sell it.</em>
          </h1>
          <p className="mt-5 text-lg text-muted-foreground max-w-lg">
            Send us a short message about your products. Our team replies on WhatsApp,
            agrees on pricing, then lists, ships, and pays you out — no dashboard, no paperwork.
          </p>

          <div className="mt-10 grid sm:grid-cols-3 gap-4">
            {[
              { i: MessageCircle, t: "One chat", d: "All negotiations happen on WhatsApp." },
              { i: Wallet, t: "Mobile Money payout", d: "Get paid after each delivered order." },
              { i: ShieldCheck, t: "We handle buyers", d: "Listing, support, and shipping on us." },
            ].map(({ i: Icon, t, d }) => (
              <div key={t} className="rounded-2xl bg-[var(--cream)] p-5">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon className="h-4 w-4" /></div>
                <h3 className="mt-3 font-display text-base font-semibold">{t}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact form */}
        <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-soft)] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-[var(--cream)]">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-semibold">ZS</div>
              <div>
                <p className="text-sm font-semibold">Contact zedshop admin</p>
                <p className="text-xs text-muted-foreground">We reply on WhatsApp within ~2h</p>
              </div>
            </div>
            <span className="rounded-full bg-primary/10 text-primary px-2.5 py-1 text-[11px] font-semibold">Online</span>
          </div>

          {sent ? (
            <div className="p-8 text-center space-y-4">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary/10"><CheckCircle2 className="h-7 w-7 text-primary" /></div>
              <h3 className="font-display text-2xl font-semibold">Message sent to admin</h3>
              <p className="text-sm text-muted-foreground">We opened WhatsApp so you can send it directly too. If it didn't open, tap the button below.</p>
              <a
                href={`https://wa.me/${adminWa.replace(/[^0-9]/g, "")}`}
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors"
              >
                Open WhatsApp <ArrowRight className="h-4 w-4" />
              </a>
              <button onClick={() => setSent(false)} className="block mx-auto text-xs text-muted-foreground hover:text-foreground underline">Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} className="p-6 space-y-4">
              <Field icon={User} label="Full name" name="full_name" placeholder="Amina Mukamana" error={errors.full_name} />
              <Field icon={Phone} label="WhatsApp number" name="whatsapp" placeholder="+260 97 000 0000" error={errors.whatsapp} />
              <Field icon={Mail} label="Email" name="email" type="email" placeholder="you@workshop.com" error={errors.email} />
              <label className="block">
                <span className="text-xs font-medium text-muted-foreground">Tell us about your products</span>
                <div className="mt-1.5 flex items-start gap-2 rounded-xl border border-border bg-background px-3 py-2.5 focus-within:border-primary transition-colors">
                  <Pencil className="h-4 w-4 mt-1 text-muted-foreground" />
                  <textarea
                    name="message" rows={5} maxLength={2000}
                    placeholder="Handwoven sisal baskets, ~24 in stock. Suggested price $40."
                    className="flex-1 bg-transparent text-sm outline-none resize-none"
                  />
                </div>
                {errors.message && <p className="mt-1 text-xs text-destructive">{errors.message}</p>}
              </label>
              <button
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3.5 text-sm font-semibold hover:bg-[var(--primary-glow)] transition-colors disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {submitting ? "Sending…" : "Send to admin"}
              </button>
              <p className="text-[11px] text-muted-foreground text-center">By sending you agree to be contacted on the WhatsApp number above.</p>
            </form>
          )}
        </div>
      </section>

      {/* STEPS */}
      <section className="container-page py-20">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">How it works</p>
        <h2 className="mt-2 font-display text-4xl font-semibold max-w-2xl">From your workshop to a buyer's doorstep in five quiet steps.</h2>
        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-5 gap-5">
          {[
            { n: "01", t: "Send us a message", d: "Use the form. Include photos via WhatsApp afterwards." },
            { n: "02", t: "We agree on pricing", d: "Quick chat on WhatsApp to set price and quantity." },
            { n: "03", t: "We list & sell", d: "Approved products go live under the zedshop storefront." },
            { n: "04", t: "We handle shipping", d: "Pickup, packing, delivery and buyer support — all on us." },
            { n: "05", t: "Get paid out", d: "Mobile Money payout once the buyer confirms delivery." },
          ].map((s) => (
            <div key={s.n} className="rounded-2xl border border-border bg-card p-6">
              <div className="font-display text-3xl font-semibold text-primary">{s.n}</div>
              <h3 className="mt-4 font-display text-lg font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Field({ icon: Icon, label, name, type = "text", placeholder, error }: { icon: React.ComponentType<{ className?: string }>; label: string; name: string; type?: string; placeholder?: string; error?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-background px-3 focus-within:border-primary transition-colors">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <input name={name} type={type} placeholder={placeholder} className="flex-1 bg-transparent py-3 text-sm outline-none" />
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </label>
  );
}
