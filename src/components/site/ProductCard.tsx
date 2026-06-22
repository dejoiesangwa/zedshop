import { Link } from "@tanstack/react-router";
import { Star, Plus, Check } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { cart } from "@/lib/cart";

export function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);
  function quickAdd(e: React.MouseEvent) {
    e.preventDefault();
    cart.add(product.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }
  return (
    <Link
      to="/product/$id"
      params={{ id: product.id }}
      className="group block"
    >
      <div className="relative overflow-hidden rounded-2xl bg-[var(--cream)] aspect-square">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-background/90 backdrop-blur px-2.5 py-1 text-[11px] font-semibold tracking-wide">
            {product.badge}
          </span>
        )}
        <button
          onClick={quickAdd}
          aria-label="Add to cart"
          className="absolute right-3 bottom-3 grid h-10 w-10 place-items-center rounded-full bg-foreground text-background opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
        >
          {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{product.category}</p>
          <h3 className="mt-0.5 text-sm font-medium leading-snug">{product.name}</h3>
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3 w-3 fill-accent text-accent" />
            <span>{product.rating}</span>
            <span>· {product.reviews}</span>
          </div>
        </div>
        <p className="font-display text-base font-semibold whitespace-nowrap">${product.price}</p>
      </div>
    </Link>
  );
}
