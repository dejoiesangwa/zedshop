import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, ShieldCheck, Truck, RefreshCw, Headphones, Sparkles, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { WelcomePopup } from "@/components/site/WelcomePopup";
import { fetchProducts, fetchCategories } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useT } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

const HERO_SLIDES = [
  "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1920&q=80", // clean shopping bag
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1920&q=80", // premium fashion bags
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1920&q=80", // retail lifestyle
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZedShop · Shop with confidence — verified products & secure payment" },
      { name: "description", content: "Trusted products, secure payment held until delivery, and buyer protection on every eligible order." },
      { property: "og:title", content: "ZedShop · Shop with confidence" },
      { property: "og:description", content: "Verified products, secure payment, and buyer protection on every eligible order." },
    ],
  }),
  component: Index,
});

function Index() {
  const { t } = useT();
  const navigate = useNavigate();
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const [q, setQ] = useState("");

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const v = q.trim();
    navigate({ to: "/shop", search: v ? { q: v } : {} });
  }

  const featured = products.slice(0, 8);

  const byCategory = useMemo(() => {
    const map = new Map<string, typeof products>();
    for (const p of products) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return Array.from(map.entries())
      .filter(([, list]) => list.length > 0)
      .sort((a, b) => b[1].length - a[1].length);
  }, [products]);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden min-h-[540px] sm:min-h-[600px] flex items-center">
        <HeroSlideshow />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative container-page py-16 lg:py-24 text-center max-w-3xl mx-auto z-10">
          <div className="animate-fade-up text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur px-3 py-1.5 text-xs font-medium text-white">
              <Sparkles className="h-3.5 w-3.5 text-accent" /> {t("Trusted marketplace · Secure payment")}
            </span>
            <h1 className="mt-5 font-display text-5xl sm:text-6xl font-semibold leading-[1.05] tracking-tight text-white">
              {t("Shop with")} <em className="not-italic text-accent">{t("Confidence")}</em>.
            </h1>
            <p className="mt-5 text-lg text-white/85 max-w-2xl mx-auto">
              {t("Every eligible order is protected. Your payment is securely held until you receive your order and confirm everything is as expected. If there's a problem, you can report it before payment is released to the seller.")}
            </p>

            <form onSubmit={submitSearch} className="mt-8 mx-auto flex items-center gap-2 rounded-full bg-white/95 backdrop-blur pl-5 pr-1.5 py-1.5 shadow-lg max-w-md">
              <Search className="h-5 w-5 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search products…")} className="flex-1 bg-transparent outline-none text-sm text-foreground" />
              <button type="submit" className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors">{t("Search")}</button>
            </form>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-white text-foreground px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity">
                {t("Shop now")} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/how-it-works" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 backdrop-blur text-white px-6 py-3 text-sm font-medium hover:bg-white/20 transition-colors">
                {t("How it works")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="container-page pt-10 pb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: ShieldCheck, t: t("Secure payments"), s: t("Held until you confirm delivery") },
            { icon: Truck, t: t("Fast delivery"), s: t("Live tracking on every order") },
            { icon: RefreshCw, t: t("Easy returns"), s: t("Report a problem in a few clicks") },
            { icon: Headphones, t: t("Customer support"), s: t("Real people, ready to help") },
          ].map(({ icon: Icon, t: label, s }) => (
            <div key={label} className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3.5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4.5 w-4.5" /></div>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight">{label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground leading-snug">{s}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-page py-10">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs uppercase tracking-wider text-primary font-semibold">{t("Browse")}</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">{t("Shop by category")}</h2>
            </div>
            <Link to="/shop" className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1">{t("View all")} <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((c) => {
              const sample = products.find((p) => p.category === c.name);
              return (
                <Link key={c.id} to="/shop" search={{ category: c.name }} className="group relative overflow-hidden rounded-2xl aspect-square bg-[var(--cream)]">
                  {sample && (
                    <img src={sample.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <p className="text-white font-semibold text-sm truncate">{c.name}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="container-page py-10">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs uppercase tracking-wider text-primary font-semibold">{t("Handpicked")}</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">{t("Featured products")}</h2>
            </div>
            <Link to="/shop" className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1">{t("View all")} <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Per-category rows */}
      {byCategory.map(([cat, list]) => (
        <section key={cat} className="container-page py-10">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs uppercase tracking-wider text-primary font-semibold">{t("Category")}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1">{cat}</h2>
            </div>
            <Link to="/shop" search={{ category: cat }} className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1">{t("View all")} <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
            {list.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <div className="mt-6 text-center">
            <Link to="/shop" search={{ category: cat }} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium hover:bg-muted">
              {t("View all in")} {cat} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      ))}

      <PartnershipChatBanner />

      <Footer />

      <WelcomePopup />
    </div>
  );
}

function HeroSlideshow() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let timer: ReturnType<typeof setInterval> | null = null;
    function start() { timer = setInterval(() => setIdx((i) => (i + 1) % HERO_SLIDES.length), 5000); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function onVis() { if (document.hidden) stop(); else if (!timer) start(); }
    start();
    document.addEventListener("visibilitychange", onVis);
    return () => { stop(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (
    <div className="absolute inset-0 overflow-hidden">
      {HERO_SLIDES.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden="true"
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : "low"}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1500ms] ease-in-out ${i === idx ? "opacity-100" : "opacity-0"}`}
        />
      ))}
    </div>
  );
}


function PartnershipChatBanner() {
  const { t } = useT();
  const { data: settings } = useSettings();
  const phone = (settings?.partnership_whatsapp ?? "").replace(/[^0-9]/g, "");
  const waHref = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent("Hi ZedShop team, I'd like to talk about a partnership.")}`
    : "/contact";
  return (
    <section className="container-page pb-16">
      <div className="rounded-3xl border border-border bg-card p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center gap-6 justify-between shadow-[var(--shadow-soft)]">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary shrink-0">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-semibold">{t("Grow your business with ZedShop")}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground max-w-xl">{t("Ready to take your business online? Partner with ZedShop to reach more customers, increase sales, and build your brand. Let's grow together.")}</p>
          </div>
        </div>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors shrink-0"
        >
          <MessageCircle className="h-4 w-4" /> {t("Start a chat")} <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
