import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search, ShieldCheck, Truck, Wallet, Sparkles, Star } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { categories } from "@/lib/products";
import { fetchProducts } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "zedshop · Trusted marketplace for independent makers" },
      { name: "description", content: "Shop handpicked goods from verified suppliers. Mobile Money escrow, live delivery tracking, buyer protection on every order." },
      { property: "og:title", content: "zedshop · Trusted marketplace for independent makers" },
      { property: "og:description", content: "Mobile Money escrow, live delivery tracking, buyer protection on every order." },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="relative overflow-hidden">
        <div className="container-page grid lg:grid-cols-2 gap-12 py-16 lg:py-24 items-center">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-accent" /> Escrow-protected · Mobile Money
            </span>
            <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.02] tracking-tight">
              Goods from makers you can <em className="not-italic text-primary">actually trust</em>.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-lg">
              Every product on zedshop is sourced from a verified supplier and shipped under our buyer protection. One storefront, one promise.
            </p>

            <div className="mt-8 flex items-center gap-2 rounded-full border border-border bg-card pl-5 pr-1.5 py-1.5 shadow-[var(--shadow-soft)] max-w-md">
              <Search className="h-5 w-5 text-muted-foreground" />
              <input placeholder="Search baskets, coffee, leather…" className="flex-1 bg-transparent outline-none text-sm" />
              <button className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors">Search</button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-foreground text-background px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity">
                Shop now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/auth" className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-medium hover:bg-muted transition-colors">
                Create an account
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-6 text-xs text-muted-foreground">
              <div><span className="font-display text-2xl text-foreground font-semibold">12k+</span><br/>Verified buyers</div>
              <div className="h-8 w-px bg-border" />
              <div><span className="font-display text-2xl text-foreground font-semibold">480</span><br/>Approved suppliers</div>
              <div className="h-8 w-px bg-border" />
              <div className="hidden sm:block"><span className="font-display text-2xl text-foreground font-semibold">4.9</span><br/>Avg. rating</div>
            </div>
          </div>

          <div className="relative animate-fade-up">
            <div className="absolute -inset-4 rounded-[2rem] bg-[var(--gradient-hero)] opacity-10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] shadow-[var(--shadow-glow)] aspect-[4/5]">
              <img src={hero} alt="Curated artisan goods on a warm linen background" className="h-full w-full object-cover" width={1024} height={1280} />
            </div>
            <div className="absolute -bottom-6 -left-6 hidden sm:flex items-center gap-3 rounded-2xl bg-background border border-border shadow-[var(--shadow-soft)] px-4 py-3 animate-float">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary"><ShieldCheck className="h-5 w-5" /></div>
              <div><p className="text-xs text-muted-foreground">Funds held in escrow</p><p className="text-sm font-medium">Released on delivery</p></div>
            </div>
            <div className="absolute -top-4 -right-4 hidden sm:flex items-center gap-2 rounded-2xl bg-background border border-border shadow-[var(--shadow-soft)] px-4 py-3 animate-float" style={{ animationDelay: "1.5s" }}>
              <Star className="h-4 w-4 fill-accent text-accent" />
              <p className="text-sm font-medium">4.9 · 8,420 reviews</p>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="container-page py-16">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold">Shop by category</h2>
          <Link to="/shop" className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1">All <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((c, i) => (
            <Link
              key={c.name}
              to="/shop"
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 aspect-square flex flex-col justify-between hover:border-primary/40 hover:shadow-[var(--shadow-soft)] transition-all"
            >
              <div className="text-2xl font-display font-semibold text-muted-foreground/40 group-hover:text-primary transition-colors">0{i + 1}</div>
              <div>
                <p className="font-display text-lg font-semibold">{c.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{c.count} items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-wider text-accent-foreground/80 font-semibold">Curated weekly</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">Featured products</h2>
          </div>
          <Link to="/shop" className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {products.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section id="trust" className="container-page py-20">
        <div className="rounded-3xl bg-[var(--gradient-hero)] text-primary-foreground p-10 lg:p-16 relative overflow-hidden">
          <div className="absolute -top-32 -right-32 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
          <div className="relative max-w-2xl">
            <p className="text-xs uppercase tracking-wider text-accent font-semibold">Why zedshop</p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold leading-tight">Trust isn't a feature. It's the product.</h2>
            <p className="mt-4 text-primary-foreground/80 text-lg">We sit between buyers and suppliers so nobody has to take a leap of faith.</p>
          </div>
          <div className="relative mt-10 grid sm:grid-cols-3 gap-6">
            {[
              { icon: Wallet, t: "Mobile Money escrow", d: "Your payment is held until you confirm delivery — never sent to suppliers directly." },
              { icon: Truck, t: "Live delivery tracking", d: "Watch your order move on a live map from pickup to your doorstep." },
              { icon: ShieldCheck, t: "Verified suppliers only", d: "Every supplier passes ID, phone, and trust-score review before they can propose products." },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="rounded-2xl bg-primary-foreground/5 border border-primary-foreground/10 p-6 backdrop-blur">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="h-5 w-5" /></div>
                <h3 className="mt-4 font-display text-xl font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-primary-foreground/75">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="container-page py-20">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-wider text-primary font-semibold">How it works</p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold leading-tight">A simple, safe path from browsing to your doorstep.</h2>
          <p className="mt-4 text-muted-foreground text-lg">
            zedshop sits between you and the supplier. We verify the maker, hold your payment in escrow,
            and only release it once you've received your order — so every purchase is protected by default.
          </p>
        </div>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { n: "1", t: "Browse & order", d: "Pick from verified suppliers and add to cart. No middlemen, no haggling.", icon: Search },
            { n: "2", t: "Pay into escrow", d: "Pay with Mobile Money or Airtel Money. Funds are held by zedshop — not sent to the supplier yet.", icon: Wallet },
            { n: "3", t: "Supplier ships, we track", d: "The supplier prepares and hands off to our courier. You watch every status update in real time.", icon: Truck },
            { n: "4", t: "Confirm & we release payment", d: "Once you confirm delivery, escrow releases funds to the supplier. If anything goes wrong, open a dispute.", icon: ShieldCheck },
          ].map(({ n, t: title, d, icon: Icon }) => (
            <div key={n} className="relative rounded-2xl border border-border bg-card p-6 hover:border-primary/40 hover:shadow-[var(--shadow-soft)] transition-all">
              <div className="flex items-start justify-between">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div>
                <span className="font-display text-3xl font-semibold text-muted-foreground/30">{n}</span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{d}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-foreground text-background px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity">
            Start shopping <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/faq" className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-medium hover:bg-muted">
            Read the FAQ
          </Link>
        </div>
      </section>


      <section className="container-page py-12">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold">Trending this week</h2>
          <Link to="/shop" className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {products.slice(2, 6).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="container-page py-20">
        <div className="rounded-3xl border border-border bg-[var(--cream)] p-10 lg:p-14 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-xs uppercase tracking-wider text-primary font-semibold">For makers</p>
            <h2 className="mt-2 font-display text-4xl font-semibold">Have products to sell? We'll do the selling.</h2>
            <p className="mt-4 text-muted-foreground max-w-md">Propose your products through chat. We list, sell, ship, and pay you out — minus a transparent commission.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 lg:justify-end">
            <Link to="/supplier" className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors">
              Apply as supplier <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/supplier" className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-medium hover:bg-muted">
              See how it works
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
