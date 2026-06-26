import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ArrowRight, MessageCircle, CheckCircle2, Wallet, ShieldCheck, Camera, Send } from "lucide-react";
import { useState } from "react";


export const Route = createFileRoute("/supplier")({
  head: () => ({
    meta: [
      { title: "Become a supplier · zedshop" },
      { name: "description", content: "Propose your products via chat. We list, sell, ship, and pay you out — minus a transparent commission." },
    ],
  }),
  component: Supplier,
});

function Supplier() {
  const [price, setPrice] = useState(40);
  const commission = 0.15;
  const payout = price * (1 - commission);

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="container-page pt-16 pb-12 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
            For makers · Consignment model
          </span>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl font-semibold leading-[1.05]">
            You make it. <em className="not-italic text-primary">We sell it.</em>
          </h1>
          <p className="mt-5 text-lg text-muted-foreground max-w-lg">
            Propose your products through chat. Our team lists, sells, ships, and handles customers — then pays you out via Mobile Money on a schedule that works for you.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/contact" search={{ type: "supplier" }} className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors">
              Apply as supplier <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#how" className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-medium hover:bg-muted">
              How it works
            </a>
          </div>

        </div>

        {/* Chat preview */}
        <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-soft)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-[var(--cream)]">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-semibold">ZS</div>
              <div>
                <p className="text-sm font-semibold">zedshop · Admin</p>
                <p className="text-xs text-muted-foreground">Usually replies in ~ 2h</p>
              </div>
            </div>
            <span className="rounded-full bg-primary/10 text-primary px-2.5 py-1 text-xs font-semibold">Active</span>
          </div>
          <div className="p-5 space-y-3">
            <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-muted px-4 py-2.5 text-sm">
              Hi! Send 3 product photos, a short description, and your suggested price.
            </div>
            <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-4 py-2.5 text-sm">
              Handwoven sisal basket, large. Suggested ${price}, qty 24.
            </div>
            <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-muted px-4 py-2.5 text-sm">
              Looks great. We'd list at $58. Your payout per unit: <span className="font-semibold text-primary">${payout.toFixed(2)}</span>.
            </div>
            <div className="rounded-xl bg-[var(--cream)] p-3 border border-border">
              <label className="text-xs text-muted-foreground">Your suggested price</label>
              <input type="range" min={10} max={200} value={price} onChange={(e) => setPrice(+e.target.value)} className="w-full accent-primary" />
              <div className="flex justify-between text-xs font-medium">
                <span>Price <strong className="font-display text-base">${price}</strong></span>
                <span>Commission 15%</span>
                <span>Payout <strong className="font-display text-base text-primary">${payout.toFixed(2)}</strong></span>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2">
              <Camera className="h-4 w-4 text-muted-foreground" />
              <input className="flex-1 bg-transparent text-sm outline-none" placeholder="Type a message…" />
              <button className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground"><Send className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="container-page py-20">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">How it works</p>
        <h2 className="mt-2 font-display text-4xl font-semibold max-w-2xl">From your workshop to a buyer's doorstep in five quiet steps.</h2>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-5 gap-5">
          {[
            { n: "01", t: "Register & verify", d: "Submit ID, phone, and Mobile Money number. Approved in 24h." },
            { n: "02", t: "Propose products", d: "Chat with our team. Send photos, price, and quantity." },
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

      {/* BENEFITS */}
      <section className="container-page py-16">
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { i: MessageCircle, t: "One chat, zero paperwork", d: "Negotiate price, quantity, and pickup right in the dashboard chat." },
            { i: Wallet, t: "Live payout calculator", d: "See your net take-home update as you and admin agree on a price." },
            { i: ShieldCheck, t: "Trust score that pays off", d: "Verified, reliable suppliers get faster payouts and priority listings." },
          ].map(({ i: Icon, t, d }) => (
            <div key={t} className="rounded-2xl bg-[var(--cream)] p-6">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon className="h-5 w-5" /></div>
              <h3 className="mt-4 font-display text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-20">
        <div className="on-hero rounded-3xl p-10 lg:p-16 text-center relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
          <CheckCircle2 className="mx-auto h-10 w-10 text-accent" />
          <h2 className="mt-4 font-display text-4xl sm:text-5xl font-semibold">Ready to put your products in front of 12,000+ buyers?</h2>
          <p className="mt-4 muted max-w-xl mx-auto">Apply in under 5 minutes. We'll review your profile and unlock your supplier chat within a day.</p>
          <Link to="/contact" search={{ type: "supplier" }} className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent text-accent-foreground px-7 py-3.5 text-sm font-semibold hover:opacity-90 transition-opacity">
            Apply as supplier <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>


      <Footer />
    </div>
  );
}
