import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { categories } from "@/lib/products";
import { fetchProducts } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { SlidersHorizontal, Loader2 } from "lucide-react";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop · zedshop" },
      { name: "description", content: "Browse handpicked artisan goods from verified suppliers — baskets, ceramics, coffee, leather, textiles and more." },
    ],
  }),
  component: Shop,
});

function Shop() {
  const [active, setActive] = useState<string>("All");
  const { data: products = [], isLoading } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const list = active === "All" ? products : products.filter((p) => p.category === active);

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">Catalog</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">All products</h1>
        <p className="mt-3 text-muted-foreground max-w-xl">Every item is sourced from a verified supplier and shipped under buyer protection.</p>
      </section>

      <section className="container-page py-6 flex items-center gap-3 overflow-x-auto">
        <button className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium shrink-0">
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </button>
        {["All", ...categories.map((c) => c.name)].map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={`rounded-full px-4 py-2 text-sm font-medium shrink-0 transition-colors ${
              active === c ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:bg-secondary"
            }`}
          >
            {c}
          </button>
        ))}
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
