import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { categories, type Product } from "@/lib/products";
import { fetchProducts } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { SlidersHorizontal, Loader2, Sparkles, Flame, Star, Clock } from "lucide-react";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop · zedshop" },
      { name: "description", content: "Browse handpicked artisan goods from verified suppliers — baskets, ceramics, coffee, leather, textiles and more." },
    ],
  }),
  component: Shop,
});

type Sort = "newest" | "bestseller" | "recommended" | "trending";

const SORTS: { id: Sort; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "newest", label: "Newest", icon: Clock },
  { id: "bestseller", label: "Best sellers", icon: Flame },
  { id: "recommended", label: "Recommended", icon: Star },
  { id: "trending", label: "Trending", icon: Sparkles },
];

function sortProducts(list: Product[], sort: Sort): Product[] {
  const arr = [...list];
  switch (sort) {
    case "newest":
      return arr.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    case "bestseller":
      return arr.sort((a, b) => b.reviews - a.reviews);
    case "recommended":
      return arr.sort((a, b) => b.rating - a.rating);
    case "trending":
      return arr.sort((a, b) => b.rating * b.reviews - a.rating * a.reviews);
  }
}

function Shop() {
  const { t } = useT();
  const [active, setActive] = useState<string>("All");
  const [sort, setSort] = useState<Sort>("recommended");
  const { data: products = [], isLoading } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const list = useMemo(() => {
    const filtered = active === "All" ? products : products.filter((p) => p.category === active);
    return sortProducts(filtered, sort);
  }, [products, active, sort]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">{t("Catalog")}</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">{t("All products")}</h1>
        <p className="mt-3 text-muted-foreground max-w-xl">{t("Every item is sourced from a verified supplier and shipped under buyer protection.")}</p>
      </section>

      <section className="container-page py-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium shrink-0">
            <SlidersHorizontal className="h-4 w-4" /> {t("Filters")}
          </button>
          {["All", ...categories.map((c) => c.name)].map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              className={`rounded-full px-4 py-2 text-sm font-medium shrink-0 transition-colors ${
                active === c ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:bg-secondary"
              }`}
            >
              {c === "All" ? t("All") : c}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground shrink-0 pr-2">{t("Sort")}</span>
          {SORTS.map((s) => {
            const on = sort === s.id;
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setSort(s.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium shrink-0 transition-all ${
                  on ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]" : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t(s.label)}
              </button>
            );
          })}
        </div>
      </section>

      {isLoading ? (
        <section className="container-page py-20 grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></section>
      ) : (
        <section className="container-page py-8 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </section>
      )}

      <Footer />
    </div>
  );
}
