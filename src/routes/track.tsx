import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { CheckCircle2, Package, Truck, MapPin, ShieldCheck, MessageCircle, Loader2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchOrder, confirmDelivery, type OrderRow } from "@/lib/api";
import { useSettings } from "@/lib/settings";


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

const STEPS: { key: OrderRow["status"]; icon: typeof CheckCircle2; t: string; d: string }[] = [
  { key: "paid_escrow", icon: CheckCircle2, t: "Payment in escrow", d: "We're holding your payment safely." },
  { key: "preparing", icon: Package, t: "Supplier preparing", d: "Your order has been sent to the maker." },
  { key: "out_for_delivery", icon: Truck, t: "Out for delivery", d: "On the way to your address." },
  { key: "delivered", icon: MapPin, t: "Delivered", d: "Funds released to the supplier." },
];

function statusIndex(s: OrderRow["status"]) {
  return Math.max(0, STEPS.findIndex((x) => x.key === s));
}

function Track() {
  const { id } = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: settings } = useSettings();
  const { data, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => fetchOrder(id!),
    enabled: !!id,
    refetchInterval: 4000,
  });


  if (!id) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <section className="container-page pt-12 pb-6">
          <p className="text-xs uppercase tracking-wider text-primary font-semibold">Order tracking</p>
          <h1 className="mt-2 font-display text-5xl font-semibold">Track any order</h1>
          <p className="mt-3 text-muted-foreground">Enter your order ID to see live status.</p>
        </section>
        <section className="container-page pb-20">
          <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const v = String(f.get("id") ?? ""); if (v) navigate({ to: "/track", search: { id: v } }); }} className="flex max-w-md gap-2">
            <input name="id" placeholder="Order ID" className="flex-1 rounded-full border border-border bg-background px-5 py-3 text-sm outline-none focus:border-primary" />
            <button className="rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium">Track</button>
          </form>
        </section>
        <Footer />
      </div>
    );
  }

  if (isLoading) return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  if (!data) {
    return (
      <div className="min-h-screen grid place-items-center px-4 text-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Order not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in with the account that placed the order.</p>
          <Link to="/auth" className="mt-4 inline-flex rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm">Sign in</Link>
        </div>
      </div>
    );
  }

  const { order, items, ledger } = data;
  const active = statusIndex(order.status);

  async function onConfirm() {
    await confirmDelivery(order.id, Number(order.total));
    qc.invalidateQueries({ queryKey: ["order", id] });
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">Order tracking</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">Order <span className="text-primary">#{order.id.slice(0, 8).toUpperCase()}</span></h1>
        <p className="mt-3 text-muted-foreground">Total ${Number(order.total).toFixed(2)} · {items.length} {items.length === 1 ? "item" : "items"} · {order.payment_method.toUpperCase()}</p>
      </section>

      <section className="container-page pb-20 grid lg:grid-cols-[1fr_360px] gap-10 items-start">
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <ol className="relative space-y-8">
            {STEPS.map((s, i) => {
              const done = i <= active;
              const current = i === active && order.status !== "delivered";
              const Icon = s.icon;
              return (
                <li key={s.t} className="flex gap-4">
                  <div className="relative flex flex-col items-center">
                    <div className={`grid h-11 w-11 place-items-center rounded-full ${done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"} ${current ? "ring-4 ring-primary/15" : ""}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    {i < STEPS.length - 1 && <div className={`mt-2 w-0.5 flex-1 ${done ? "bg-primary" : "bg-border"}`} style={{ minHeight: 32 }} />}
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

          {order.status === "out_for_delivery" ? (
            <button onClick={onConfirm} className="mt-6 w-full rounded-full bg-primary text-primary-foreground py-3.5 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors">
              Confirm delivery & release payment
            </button>
          ) : order.status === "delivered" ? (
            <p className="mt-6 text-sm text-center text-primary font-medium">Order completed. Thank you for shopping with zedshop.</p>
          ) : null}
        </div>


        <aside className="space-y-4">
          <div className="rounded-2xl bg-[var(--cream)] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-primary" /> Escrow active</div>
            <p className="mt-2 text-xs text-muted-foreground">Funds will only be released once you confirm delivery. Cancel anytime before pickup for a full refund.</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Items</p>
            <ul className="mt-3 space-y-3">
              {items.map((it) => (
                <li key={it.id} className="flex gap-3 text-sm">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[var(--cream)]"><img src={it.image} alt="" className="h-full w-full object-cover" /></div>
                  <div className="flex-1 min-w-0"><p className="truncate font-medium">{it.name}</p><p className="text-xs text-muted-foreground">Qty {it.quantity}</p></div>
                  <p className="font-medium">${(Number(it.unit_price) * it.quantity).toFixed(2)}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Escrow ledger</p>
            <ul className="mt-3 space-y-2 text-xs">
              {ledger.map((l) => (
                <li key={l.id} className="flex justify-between gap-3">
                  <span className="text-muted-foreground">{new Date(l.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  <span className="flex-1 font-medium">{l.note ?? l.event}</span>
                  {l.amount != null && <span>${Number(l.amount).toFixed(2)}</span>}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Need help?</p>
            <p className="mt-2 font-display text-lg font-semibold">We're one tap away.</p>
            {(() => {
              const phone = (settings?.partnership_whatsapp ?? settings?.contact_phone ?? "").replace(/[^0-9]/g, "");
              const href = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(`Hi, I need help with order #${order.id.slice(0,8).toUpperCase()}`)}` : "/contact";
              return (
                <a href={href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full bg-foreground text-background px-4 py-2 text-sm font-medium hover:opacity-90">
                  <MessageCircle className="h-4 w-4" /> Chat support
                </a>
              );
            })()}
          </div>

        </aside>
      </section>

      <Footer />
    </div>
  );
}
