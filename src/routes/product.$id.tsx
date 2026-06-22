import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { fetchProduct, fetchProducts, fetchReviews, addReview, toggleWishlist, fetchWishlist } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, ShieldCheck, Truck, Wallet, Heart, ArrowLeft, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { cart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/product/$id")({
  head: ({ params }) => ({
    meta: [{ title: `${params.id} · zedshop` }],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: product, isLoading } = useQuery({ queryKey: ["product", id], queryFn: () => fetchProduct(id) });
  const { data: allProducts = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const { data: reviews = [] } = useQuery({ queryKey: ["reviews", id], queryFn: () => fetchReviews(id) });
  const { data: wishlist = [] } = useQuery({ queryKey: ["wishlist", user?.id ?? "anon"], queryFn: fetchWishlist, enabled: !!user });
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (isLoading) {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }
  if (!product) {
    return (
      <div className="min-h-screen grid place-items-center px-4 text-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Product not found</h1>
          <Link to="/shop" className="mt-4 inline-flex items-center gap-2 text-primary">Back to shop</Link>
        </div>
      </div>
    );
  }

  const saved = wishlist.includes(product.id);
  const related = allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  function addToCart() {
    if (!product) return;
    cart.add(product.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  async function onSave() {
    if (!user) { window.location.href = "/auth"; return; }
    await toggleWishlist(product!.id);
    qc.invalidateQueries({ queryKey: ["wishlist", user.id] });
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="container-page pt-8 pb-4">
        <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to shop
        </Link>
      </section>

      <section className="container-page grid lg:grid-cols-2 gap-12 pb-16">
        <div className="overflow-hidden rounded-3xl bg-[var(--cream)] aspect-square">
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" width={1024} height={1024} />
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-primary font-semibold">{product.category}</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold leading-tight">{product.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Star className="h-4 w-4 fill-accent text-accent" />
            <span className="font-medium text-foreground">{product.rating}</span>
            <span>· {product.reviews} reviews</span>
          </div>

          <p className="mt-6 font-display text-4xl font-semibold">${product.price}</p>
          <p className="mt-5 text-muted-foreground leading-relaxed">{product.description}</p>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-border bg-background">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3 text-lg">−</button>
              <span className="w-8 text-center font-medium">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-4 py-3 text-lg">+</button>
            </div>
            <button onClick={addToCart} className="flex-1 rounded-full bg-primary text-primary-foreground py-3.5 font-medium hover:bg-[var(--primary-glow)] transition-colors inline-flex items-center justify-center gap-2">
              {added ? <><Check className="h-4 w-4" /> Added to cart</> : <>Add to cart · ${product.price * qty}</>}
            </button>
            <button onClick={onSave} className={`grid h-12 w-12 place-items-center rounded-full border ${saved ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"}`} aria-label="Save">
              <Heart className={`h-5 w-5 ${saved ? "fill-current" : ""}`} />
            </button>
          </div>

          <div className="mt-8 grid sm:grid-cols-3 gap-3">
            {[
              { i: ShieldCheck, t: "Escrow protected" },
              { i: Truck, t: "Live tracking" },
              { i: Wallet, t: "Mobile Money" },
            ].map(({ i: Icon, t }) => (
              <div key={t} className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3">
                <Icon className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ReviewsSection productId={product.id} reviews={reviews} canReview={!!user} onPosted={() => qc.invalidateQueries({ queryKey: ["reviews", product.id] })} />

      <section className="container-page pb-20">
        <h2 className="font-display text-3xl font-semibold mb-8">You may also like</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-10">
          {related.map((p) => (
            <Link key={p.id} to="/product/$id" params={{ id: p.id }} className="group block">
              <div className="overflow-hidden rounded-2xl bg-[var(--cream)] aspect-square">
                <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="mt-3 flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{p.category}</p>
                  <h3 className="text-sm font-medium">{p.name}</h3>
                </div>
                <p className="font-display font-semibold">${p.price}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function ReviewsSection({ productId, reviews, canReview, onPosted }: { productId: string; reviews: { id: string; rating: number; body: string; created_at: string }[]; canReview: boolean; onPosted: () => void }) {
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true); setErr(null);
    try {
      await addReview(productId, rating, body.trim());
      setBody("");
      onPosted();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not post review");
    } finally { setBusy(false); }
  }

  return (
    <section className="container-page pb-16">
      <h2 className="font-display text-3xl font-semibold mb-8">Reviews</h2>
      <div className="grid lg:grid-cols-[1fr_360px] gap-10 items-start">
        <div className="space-y-4">
          {reviews.length === 0 && <p className="text-muted-foreground text-sm">No reviews yet — be the first to share your experience.</p>}
          {reviews.map((r) => (
            <div key={r.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-2 text-sm">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-accent text-accent" : "text-muted-foreground"}`} />
                ))}
                <span className="text-xs text-muted-foreground ml-2">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
              <p className="mt-3 text-sm">{r.body}</p>
            </div>
          ))}
        </div>
        <aside className="rounded-3xl bg-[var(--cream)] p-6 sticky top-24">
          <p className="font-display text-lg font-semibold">Leave a review</p>
          {!canReview ? (
            <>
              <p className="mt-2 text-sm text-muted-foreground">Sign in to share your experience with this product.</p>
              <Link to="/auth" className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-primary text-primary-foreground py-3 text-sm font-medium">Sign in</Link>
            </>
          ) : (
            <form onSubmit={submit} className="mt-3 space-y-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button type="button" key={i} onClick={() => setRating(i + 1)} aria-label={`${i + 1} stars`}>
                    <Star className={`h-6 w-6 ${i < rating ? "fill-accent text-accent" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                placeholder="What did you like about it?"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
              {err && <p className="text-sm text-destructive">{err}</p>}
              <button disabled={busy} className="w-full rounded-full bg-primary text-primary-foreground py-3 text-sm font-medium disabled:opacity-50">
                {busy ? "Posting…" : "Post review"}
              </button>
            </form>
          )}
        </aside>
      </div>
    </section>
  );
}
