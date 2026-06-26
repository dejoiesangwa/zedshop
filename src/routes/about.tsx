import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ArrowRight, Sparkles, Heart, Globe, Users } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About · zedshop" },
      { name: "description", content: "zedshop is a trusted marketplace built around makers — one storefront, verified suppliers, escrow on every order." },
      { property: "og:title", content: "About zedshop" },
      { property: "og:description", content: "A trusted marketplace built around independent makers." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="container-page pt-16 pb-12 max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-accent" /> Our story
        </span>
        <h1 className="mt-5 font-display text-5xl sm:text-6xl font-semibold leading-[1.05]">
          Built so makers and buyers can <em className="not-italic text-primary">trust each other</em>.
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          zedshop started with a simple frustration — independent makers had beautiful products but no easy way to reach buyers, and buyers had no easy way to know who to trust. So we built one storefront that stands behind every product.
        </p>
      </section>

      <section className="container-page py-16 grid md:grid-cols-3 gap-5">
        {[
          { i: Users, t: "480 verified suppliers", d: "Each one passes ID, phone, and trust-score review before listing." },
          { i: Heart, t: "12,000+ happy buyers", d: "4.9 average rating across 8,000+ verified reviews." },
          { i: Globe, t: "Pan-African delivery", d: "From Kigali to Lagos to Nairobi — with live tracking the whole way." },
        ].map(({ i: Icon, t, d }) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-6">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon className="h-5 w-5" /></div>
            <h3 className="mt-4 font-display text-xl font-semibold">{t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <section className="container-page py-16 grid md:grid-cols-2 gap-10 items-start">
        <div>
          <p className="text-xs uppercase tracking-wider text-primary font-semibold">Buyer protection</p>
          <h2 className="mt-2 font-display text-4xl font-semibold">Every order is escrow-protected.</h2>
          <p className="mt-4 text-muted-foreground">When you pay, your money stops with zedshop, not the supplier. We hold it safely until you confirm delivery. If something doesn't arrive, doesn't match, or arrives broken — you get refunded automatically.</p>
        </div>
        <ul className="rounded-3xl bg-[var(--cream)] p-6 space-y-4 text-sm">
          {[
            "Funds held in escrow until you confirm delivery",
            "Refunded automatically for non-delivery",
            "Verified supplier identities — no anonymous sellers",
            "Independent dispute resolution within 48 hours",
            "Live delivery tracking on every order",
          ].map((p) => (
            <li key={p} className="flex items-start gap-3"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{p}</li>
          ))}
        </ul>
      </section>

      <section className="container-page py-20">
        <div className="on-hero rounded-3xl p-10 lg:p-16 text-center relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
          <h2 className="relative font-display text-4xl sm:text-5xl font-semibold">Join the marketplace built around makers.</h2>
          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-accent text-accent-foreground px-7 py-3.5 text-sm font-semibold hover:opacity-90">
              Start shopping <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/supplier" className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/30 text-primary-foreground px-7 py-3.5 text-sm font-semibold hover:bg-primary-foreground/10">
              Become a supplier
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
