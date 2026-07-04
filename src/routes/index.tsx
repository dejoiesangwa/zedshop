import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, ShieldCheck, Truck, Wallet, Sparkles, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { fetchProducts } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

const HERO_SLIDES = [
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1920&q=80", // shopping bags fashion
  "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1920&q=80", // electronics shopping
  "https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=1920&q=80", // marketplace / packages
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1920&q=80", // retail lifestyle
];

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
  const { t } = useT();
  const navigate = useNavigate();
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const [q, setQ] = useState("");

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const v = q.trim();
    navigate({ to: "/shop", search: v ? { q: v } : {} });
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero with slideshow */}
      <section className="relative overflow-hidden min-h-[540px] sm:min-h-[600px] flex items-center">
        <HeroSlideshow />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative container-page py-16 lg:py-24 text-center max-w-3xl mx-auto z-10">
          <div className="animate-fade-up text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur px-3 py-1.5 text-xs font-medium text-white">
              <Sparkles className="h-3.5 w-3.5 text-accent" /> {t("Escrow-protected · Mobile Money")}
            </span>
            <h1 className="mt-5 font-display text-5xl sm:text-6xl font-semibold leading-[1.05] tracking-tight text-white">
              {t("Shop with")} <em className="not-italic text-accent">{t("Confidence")}</em>.
            </h1>
            <p className="mt-5 text-lg text-white/85 max-w-2xl mx-auto">
              {t("Every eligible order is protected. Your payment is securely held until you receive your order and confirm everything is as expected. If there's a problem, you can report it before payment is released to the seller.")}
            </p>

            <form onSubmit={submitSearch} className="mt-8 mx-auto flex items-center gap-2 rounded-full bg-white/95 backdrop-blur pl-5 pr-1.5 py-1.5 shadow-lg max-w-md">
              <Search className="h-5 w-5 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search baskets, coffee, leather…")} className="flex-1 bg-transparent outline-none text-sm text-foreground" />
              <button type="submit" className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors">{t("Search")}</button>
            </form>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-white text-foreground px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity">
                {t("Shop now")} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/faq" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 backdrop-blur text-white px-6 py-3 text-sm font-medium hover:bg-white/20 transition-colors">
                {t("How it works")}
              </Link>
            </div>
          </div>
        </div>
      </section>


      {/* Slim trust strip (3 tiny pills) */}
      <section className="container-page pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { icon: ShieldCheck, t: t("Escrow protected") },
            { icon: Truck, t: t("Live delivery tracking") },
            { icon: Wallet, t: t("Mobile Money & card") },
          ].map(({ icon: Icon, t: label }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" /></div>
              <span className="text-sm font-medium">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="container-page py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-wider text-primary font-semibold">{t("Curated weekly")}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">{t("Featured products")}</h2>
          </div>
          <Link to="/shop" className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1">{t("View all")} <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {products.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* New arrivals */}
      {products.length > 8 && (
        <section className="container-page py-12">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold">{t("New arrivals")}</h2>
            <Link to="/shop" search={{ sort: "newest" }} className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1">{t("View all")} <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
            {products.slice(8, 16).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <PartnershipChatBanner />

      <Footer />
    </div>
  );
}

function HeroSlideshow() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let timer: ReturnType<typeof setInterval> | null = null;
    function start() {
      timer = setInterval(() => setIdx((i) => (i + 1) % HERO_SLIDES.length), 5000);
    }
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
    ? `https://wa.me/${phone}?text=${encodeURIComponent("Hi zedshop team, I'd like to talk about a partnership.")}`
    : "/contact";
  return (
    <section className="container-page pb-16">
      <div className="rounded-3xl border border-border bg-card p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center gap-6 justify-between shadow-[var(--shadow-soft)]">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary shrink-0">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-semibold">{t("Chat with our partnership team")}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground max-w-xl">{t("Brands, NGOs, and bulk buyers — talk to a real person about wholesale pricing, co-branded drops, and supplier partnerships.")}</p>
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
