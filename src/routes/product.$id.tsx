import { createFileRoute, notFound, Link, useRouter } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { products } from "@/lib/products";
import { Star, ShieldCheck, Truck, Wallet, Heart, ArrowLeft, Check } from "lucide-react";
import { useState } from "react";
import { cart } from "@/lib/cart";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = products.find((p) => p.id === params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.name} · zedshop` },
          { name: "description", content: loaderData.product.description },
          { property: "og:title", content: loaderData.product.name },
          { property: "og:description", content: loaderData.product.description },
          { property: "og:image", content: loaderData.product.image },
        ]
      : [],
  }),
  notFoundComponent: ProductNotFound,
  errorComponent: ProductError,
  component: ProductPage,
});

function ProductNotFound() {
  return (
    <div className="min-h-screen grid place-items-center px-4 text-center">
      <div>
        <h1 className="font-display text-3xl font-semibold">Product not found</h1>
        <Link to="/shop" className="mt-4 inline-flex items-center gap-2 text-primary">Back to shop</Link>
      </div>
    </div>
  );
}
function ProductError({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="min-h-screen grid place-items-center px-4 text-center">
      <div>
        <h1 className="font-display text-3xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button onClick={() => { router.invalidate(); reset(); }} className="mt-4 rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm">Try again</button>
      </div>
    </div>
  );
}

function ProductPage() {
  const { product } = Route.useLoaderData();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  function addToCart() {
    cart.add(product.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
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
            <button className="grid h-12 w-12 place-items-center rounded-full border border-border hover:bg-muted" aria-label="Save">
              <Heart className="h-5 w-5" />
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

          <div className="mt-8 rounded-2xl bg-[var(--cream)] p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Trust timeline</p>
            <div className="mt-4 flex items-center justify-between text-xs">
              {["Paid", "Picked up", "In transit", "Delivered", "Confirmed"].map((s, i) => (
                <div key={s} className="flex flex-col items-center gap-2 flex-1">
                  <div className={`h-2.5 w-2.5 rounded-full ${i === 0 ? "bg-primary" : "bg-border"}`} />
                  <span className="text-muted-foreground">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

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
