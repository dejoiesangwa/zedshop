import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useCart, cart } from "@/lib/cart";
import { useCurrency } from "@/lib/currency";
import { Minus, Plus, Trash2, ShieldCheck, ArrowRight, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart · zedshop" },
      { name: "description", content: "Review your selected items, all protected by Mobile Money escrow until delivery." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { lines, subtotal, count } = useCart();
  const { format } = useCurrency();
  const shipping = subtotal > 80 || subtotal === 0 ? 0 : 6;
  const total = subtotal + shipping;

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">Cart</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">Your bag</h1>
        <p className="mt-3 text-muted-foreground">{count} {count === 1 ? "item" : "items"} held under buyer protection.</p>
      </section>

      {lines.length === 0 ? (
        <section className="container-page py-20 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--cream)] mb-6"><ShoppingBag className="h-7 w-7 text-primary" /></div>
          <h2 className="font-display text-2xl font-semibold">Your bag is empty</h2>
          <p className="mt-2 text-muted-foreground">Discover handpicked goods from verified makers.</p>
          <Link to="/shop" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors">
            Browse shop <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        <section className="container-page pb-20 grid lg:grid-cols-[1fr_400px] gap-10 items-start">
          <div className="rounded-3xl border border-border bg-card overflow-hidden">
            {lines.map((line, i) => (
              <div key={line.key} className={`flex gap-4 p-5 ${i > 0 ? "border-t border-border" : ""}`}>
                <Link to="/product/$id" params={{ id: line.product.id }} className="shrink-0 overflow-hidden rounded-xl bg-[var(--cream)] h-24 w-24">
                  <img src={line.product.image} alt={line.product.name} className="h-full w-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{line.product.category}</p>
                  <Link to="/product/$id" params={{ id: line.product.id }} className="font-medium leading-snug hover:text-primary">{line.product.name}</Link>
                  {line.variantLabel && <p className="text-xs text-muted-foreground mt-0.5">{line.variantLabel}</p>}
                  <p className="mt-1 font-display font-semibold">{format(line.unitPrice)}</p>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button onClick={() => cart.remove(line.key)} className="text-muted-foreground hover:text-destructive" aria-label="Remove">
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="flex items-center rounded-full border border-border">
                    <button onClick={() => cart.setQty(line.key, line.qty - 1)} className="grid h-8 w-8 place-items-center"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-7 text-center text-sm font-medium">{line.qty}</span>
                    <button onClick={() => cart.setQty(line.key, line.qty + 1)} className="grid h-8 w-8 place-items-center"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="rounded-3xl bg-[var(--cream)] p-6 sticky top-24">
            <h2 className="font-display text-xl font-semibold">Order summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-medium">{format(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd className="font-medium">{shipping === 0 ? "Free" : format(shipping)}</dd></div>
              <div className="flex justify-between pt-3 border-t border-border"><dt className="font-display text-lg">Total</dt><dd className="font-display text-lg font-semibold">{format(total)}</dd></div>
            </dl>
            <Link to="/checkout" className="mt-6 flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors">
              Checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p>Funds are held by zedshop until you confirm delivery. Cancel anytime before pickup.</p>
            </div>
          </aside>
        </section>
      )}
      <Footer />
    </div>
  );
}
