import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useCart, cart } from "@/lib/cart";
import { useEffect, useState } from "react";
import { ShieldCheck, Smartphone, CreditCard, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { createOrder } from "@/lib/api";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout · zedshop" },
      { name: "description", content: "Pay with Mobile Money or card. Your funds stay in escrow until delivery is confirmed." },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { lines, subtotal } = useCart();
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();
  const [method, setMethod] = useState<"momo" | "card">("momo");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const shipping = subtotal > 80 || subtotal === 0 ? 0 : 6;
  const total = subtotal + shipping;

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lines.length === 0 || !user) return;
    const f = new FormData(e.currentTarget);
    setSubmitting(true); setErr(null);
    try {
      const order = await createOrder({
        items: lines.map((l) => ({
          product_id: l.product.id,
          name: l.product.name,
          image: l.product.image,
          unit_price: l.unitPrice,
          quantity: l.qty,
          variant_id: l.variantId,
          variant_label: l.variantLabel,
        })),
        shipping,
        payment_method: method,
        full_name: String(f.get("name") ?? ""),
        phone: String(f.get("phone") ?? ""),
        address: `${String(f.get("address") ?? "")}, ${String(f.get("city") ?? "")}`,
      });
      cart.clear();
      navigate({ to: "/track", search: { id: order.id } });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not place order");
    } finally { setSubmitting(false); }
  }

  if (loading || !user) {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">Checkout</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">Almost there.</h1>
      </section>

      <form onSubmit={handleSubmit} className="container-page pb-20 grid lg:grid-cols-[1fr_400px] gap-10 items-start">
        <div className="space-y-8">
          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-semibold">Delivery</h2>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              <Field label="Full name" name="name" required defaultValue={profile?.full_name ?? ""} />
              <Field label="Phone" name="phone" type="tel" required defaultValue={profile?.phone ?? ""} />
              <Field label="Address" name="address" required className="sm:col-span-2" defaultValue={profile?.address ?? ""} />
              <Field label="City" name="city" required />
              <Field label="Postal code" name="postal" />
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-semibold">Payment</h2>
            <div className="mt-5 grid sm:grid-cols-2 gap-3">
              <MethodCard active={method === "momo"} onClick={() => setMethod("momo")} icon={Smartphone} title="Mobile Money" sub="MTN, Airtel" />
              <MethodCard active={method === "card"} onClick={() => setMethod("card")} icon={CreditCard} title="Card" sub="Visa, Mastercard" />
            </div>

            {method === "momo" ? (
              <div className="mt-5 grid gap-4">
                <Field label="Mobile Money number" name="momo" placeholder="07XX XXX XXX" required />
                <p className="text-xs text-muted-foreground">You'll receive a prompt to confirm the payment on your phone.</p>
              </div>
            ) : (
              <div className="mt-5 grid sm:grid-cols-2 gap-4">
                <Field label="Card number" name="card" placeholder="4242 4242 4242 4242" required className="sm:col-span-2" />
                <Field label="Expiry" name="exp" placeholder="MM/YY" required />
                <Field label="CVC" name="cvc" placeholder="123" required />
              </div>
            )}

            <div className="mt-6 flex items-start gap-2 rounded-2xl bg-[var(--cream)] p-4 text-sm">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <p className="text-muted-foreground">Your payment is held in <strong className="text-foreground">zedshop escrow</strong>. The supplier is only paid after you confirm delivery.</p>
            </div>
            {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
          </section>
        </div>

        <aside className="rounded-3xl bg-[var(--cream)] p-6 sticky top-24">
          <h2 className="font-display text-xl font-semibold">Order summary</h2>
          <ul className="mt-5 space-y-3 max-h-60 overflow-auto">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-3 text-sm">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-background"><img src={l.product.image} alt="" className="h-full w-full object-cover" /></div>
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium">{l.product.name}</p>
                  <p className="text-xs text-muted-foreground">{l.variantLabel ? `${l.variantLabel} · ` : ""}Qty {l.qty}</p>
                </div>
                <p className="font-medium">${(l.unitPrice * l.qty).toFixed(2)}</p>
              </li>
            ))}
            {lines.length === 0 && <p className="text-sm text-muted-foreground">Your cart is empty. <Link to="/shop" className="text-primary">Add something →</Link></p>}
          </ul>
          <dl className="mt-5 space-y-3 text-sm border-t border-border pt-5">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>${subtotal.toFixed(2)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</dd></div>
            <div className="flex justify-between pt-3 border-t border-border"><dt className="font-display text-lg">Total</dt><dd className="font-display text-lg font-semibold">${total.toFixed(2)}</dd></div>
          </dl>
          <button type="submit" disabled={submitting || lines.length === 0} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors disabled:opacity-50">
            {submitting ? "Processing…" : <>Pay ${total.toFixed(2)} <ArrowRight className="h-4 w-4" /></>}
          </button>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Refunded automatically if not delivered.</p>
        </aside>
      </form>

      <Footer />
    </div>
  );
}

function Field({ label, name, type = "text", required, placeholder, className = "", defaultValue }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; className?: string; defaultValue?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-xs font-medium text-muted-foreground">{label}{required && " *"}</span>
      <input name={name} type={type} required={required} placeholder={placeholder} defaultValue={defaultValue} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors" />
    </label>
  );
}

function MethodCard({ active, onClick, icon: Icon, title, sub }: { active: boolean; onClick: () => void; icon: React.ComponentType<{ className?: string }>; title: string; sub: string }) {
  return (
    <button type="button" onClick={onClick} className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${active ? "border-primary bg-primary/5" : "border-border bg-background hover:bg-muted"}`}>
      <div className={`grid h-10 w-10 place-items-center rounded-xl ${active ? "bg-primary text-primary-foreground" : "bg-muted"}`}><Icon className="h-5 w-5" /></div>
      <div><p className="text-sm font-semibold">{title}</p><p className="text-xs text-muted-foreground">{sub}</p></div>
      <div className={`ml-auto h-4 w-4 rounded-full border-2 ${active ? "border-primary bg-primary" : "border-border"}`} />
    </button>
  );
}
