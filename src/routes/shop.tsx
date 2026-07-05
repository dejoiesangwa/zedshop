import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { categories, type Product } from "@/lib/products";
import { fetchProducts } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState, useEffect } from "react";
import { SlidersHorizontal, Loader2, Sparkles, Flame, Star, Clock, X } from "lucide-react";
import { useT } from "@/lib/i18n";

type ShopSearch = { q?: string; category?: string; sort?: string };

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): ShopSearch => ({
    q: typeof s.q === "string" && s.q.length > 0 ? s.q : undefined,
    category: typeof s.category === "string" && s.category.length > 0 ? s.category : undefined,
    sort: typeof s.sort === "string" && s.sort.length > 0 ? s.sort : undefined,
  }),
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
    case "newest": return arr.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    case "bestseller": return arr.sort((a, b) => b.reviews - a.reviews);
    case "recommended": return arr.sort((a, b) => b.rating - a.rating);
    case "trending": return arr.sort((a, b) => b.rating * b.reviews - a.rating * a.reviews);
  }
}

function Shop() {
  const { t } = useT();
  const { q, category, sort: sortParam } = Route.useSearch();
  const navigate = useNavigate();
  const [active, setActive] = useState<string>(category ?? "All");
  const [sort, setSort] = useState<Sort>((sortParam as Sort) ?? "recommended");
  const [query, setQuery] = useState(q ?? "");
  const { data: products = [], isLoading } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });

  useEffect(() => { setQuery(q ?? ""); }, [q]);
  useEffect(() => { if (category) setActive(category); }, [category]);

  const list = useMemo(() => {
    let filtered = active === "All" ? products : products.filter((p) => p.category === active);
    if (q && q.trim()) {
      const needle = q.toLowerCase();
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle) ||
        (p.description ?? "").toLowerCase().includes(needle)
      );
    }
    return sortProducts(filtered, sort);
  }, [products, active, sort, q]);

  function clearSearch() { navigate({ to: "/shop", search: {} }); }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const v = query.trim();
    navigate({ to: "/shop", search: v ? { q: v } : {} });
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">{t("Catalog")}</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">
          {q ? `${t("Search results for")} "${q}"` : t("All products")}
        </h1>
        <p className="mt-3 text-muted-foreground max-w-xl">{t("Every item is sourced from a verified supplier and shipped under buyer protection.")}</p>

        <form onSubmit={submitSearch} className="mt-6 flex items-center gap-2 rounded-full border border-border bg-card pl-5 pr-1.5 py-1.5 max-w-md">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search baskets, coffee, leather…")} className="flex-1 bg-transparent outline-none text-sm" />
          {q && (
            <button type="button" onClick={clearSearch} aria-label={t("Clear search")} className="grid h-7 w-7 place-items-center rounded-full hover:bg-muted"><X className="h-3.5 w-3.5" /></button>
          )}
          <button type="submit" className="rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-medium">{t("Search")}</button>
        </form>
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
              {c === "All" ? t("All") : t(c)}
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
      ) : list.length === 0 ? (
        <section className="container-page py-20 text-center">
          <p className="text-muted-foreground">{t("No products match your search.")}</p>
          {q && <button onClick={clearSearch} className="mt-4 rounded-full border border-border px-5 py-2.5 text-sm">{t("Clear search")}</button>}
        </section>
      ) : (
        <section className="container-page py-8 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </section>
      )}

      <Footer />
    </div>
  );
}
