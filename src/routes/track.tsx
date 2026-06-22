import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { CheckCircle2, Package, Truck, MapPin, ShieldCheck, Phone } from "lucide-react";
import { useEffect, useState } from "react";

type Search = { id?: string };

export const Route = createFileRoute("/track")({
  validateSearch: (s: Record<string, unknown>): Search => ({ id: typeof s.id === "string" ? s.id : undefined }),
  head: () => ({
    meta: [
      { title: "Track order · zedshop" },
      { name: "description", content: "Track your zedshop order from pickup to your doorstep, with escrow status." },
    ],
  }),
  component: Track,
});

const steps = [
  { icon: CheckCircle2, t: "Payment in escrow", d: "We're holding your payment safely." },
  { icon: Package, t: "Supplier preparing", d: "Your order has been sent to the maker." },
  { icon: Truck, t: "Out for delivery", d: "On the way to your address." },
  { icon: MapPin, t: "Delivered", d: "Confirm to release funds to the supplier." },
];

function Track() {
  const { id } = Route.useSearch();
  const navigate = useNavigate();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a < 2 ? a + 1 : a)), 2500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">Order tracking</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">
          {id ? <>Order <span className="text-primary">{id}</span></> : "Track any order"}
        </h1>
        {id ? (
          <p className="mt-3 text-muted-foreground">Estimated delivery: within 2–4 days. You'll be notified at each step.</p>
        ) : (
          <p className="mt-3 text-muted-foreground">Enter your order ID to see live status.</p>
        )}
      </section>

      {!id ? (
        <section className="container-page pb-20">
          <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const v = String(f.get("id") ?? ""); if (v) navigate({ to: "/track", search: { id: v } }); }} className="flex max-w-md gap-2">
            <input name="id" placeholder="ZS-XXXXXX" className="flex-1 rounded-full border border-border bg-background px-5 py-3 text-sm outline-none focus:border-primary" />
            <button className="rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium">Track</button>
          </form>
        </section>
      ) : (
        <section className="container-page pb-20 grid lg:grid-cols-[1fr_360px] gap-10 items-start">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <ol className="relative space-y-8">
              {steps.map((s, i) => {
                const done = i <= active;
                const current = i === active;
                const Icon = s.icon;
                return (
                  <li key={s.t} className="flex gap-4">
                    <div className="relative flex flex-col items-center">
                      <div className={`grid h-11 w-11 place-items-center rounded-full ${done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"} ${current ? "ring-4 ring-primary/15" : ""}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      {i < steps.length - 1 && <div className={`mt-2 w-0.5 flex-1 ${done ? "bg-primary" : "bg-border"}`} style={{ minHeight: 32 }} />}
                    </div>
                    <div className="pb-2">
                      <p className="font-display text-lg font-semibold">{s.t}</p>
                      <p className="text-sm text-muted-foreground">{s.d}</p>
                      {current && <p className="mt-2 text-xs text-primary font-medium">In progress…</p>}
                    </div>
                  </li>
                );
              })}
            </ol>

            {active >= 3 ? (
              <button className="mt-6 w-full rounded-full bg-primary text-primary-foreground py-3.5 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors">
                Confirm delivery & release payment
              </button>
            ) : (
              <button disabled className="mt-6 w-full rounded-full bg-muted text-muted-foreground py-3.5 text-sm font-medium cursor-not-allowed">
                Awaiting delivery to confirm
              </button>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl bg-[var(--cream)] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-primary" /> Escrow active</div>
              <p className="mt-2 text-xs text-muted-foreground">Funds will only be released once you confirm delivery. Cancel anytime before pickup for a full refund.</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Need help?</p>
              <p className="mt-2 font-display text-lg font-semibold">We're one tap away.</p>
              <a href="tel:+250788000000" className="mt-3 inline-flex items-center gap-2 rounded-full bg-foreground text-background px-4 py-2 text-sm font-medium"><Phone className="h-4 w-4" /> Call support</a>
            </div>
            <Link to="/shop" className="block rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition-colors">
              <p className="font-display text-lg font-semibold">Keep shopping →</p>
              <p className="mt-1 text-sm text-muted-foreground">Discover more from our verified makers.</p>
            </Link>
          </aside>
        </section>
      )}

      <Footer />
    </div>
  );
}
