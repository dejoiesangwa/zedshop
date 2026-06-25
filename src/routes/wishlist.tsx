import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/lib/auth";
import { fetchProducts, fetchWishlist, toggleWishlist } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Loader2, ArrowRight, X } from "lucide-react";
import { useEffect } from "react";
import { useT } from "@/lib/i18n";
import { cart } from "@/lib/cart";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist · zedshop" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const { t } = useT();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: ids = [] } = useQuery({ queryKey: ["wishlist", user?.id ?? "anon"], queryFn: fetchWishlist, enabled: !!user });
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  const items = products.filter((p) => ids.includes(p.id));

  async function remove(id: string) {
    await toggleWishlist(id);
    qc.invalidateQueries({ queryKey: ["wishlist", user!.id] });
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">{t("Account")}</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">{t("Your wishlist")}</h1>
        <p className="mt-3 text-muted-foreground">{t("Items you've saved for later.")}</p>
      </section>

      <section className="container-page pb-20">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border p-12 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--cream)]"><Heart className="h-6 w-6 text-primary" /></div>
            <p className="mt-4 font-display text-lg">{t("No saved items yet.")}</p>
            <Link to="/shop" className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium">{t("Browse the shop")} <ArrowRight className="h-4 w-4" /></Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
            {items.map((p) => (
              <div key={p.id} className="group relative">
                <Link to="/product/$id" params={{ id: p.id }} className="block">
                  <div className="overflow-hidden rounded-2xl bg-[var(--cream)] aspect-square">
                    <img src={p.image} alt={p.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="mt-3 flex items-start justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{p.category}</p>
                      <h3 className="text-sm font-medium">{p.name}</h3>
                    </div>
                    <p className="font-display font-semibold">${p.price}</p>
                  </div>
                </Link>
                <div className="mt-2 flex gap-2">
                  <button onClick={() => cart.add(p.id, 1)} className="flex-1 rounded-full bg-foreground text-background py-2 text-xs font-medium">Add to cart</button>
                  <button onClick={() => remove(p.id)} aria-label="Remove" className="grid h-8 w-8 place-items-center rounded-full border border-border hover:bg-muted"><X className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}
