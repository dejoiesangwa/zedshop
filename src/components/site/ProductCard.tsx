import { Link, useNavigate } from "@tanstack/react-router";
import { Star, Plus, Check, MapPin, Package } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { cart } from "@/lib/cart";
import { useCurrency } from "@/lib/currency";

export function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);
  const { format } = useCurrency();
  const navigate = useNavigate();
  function quickAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (product.hasVariants) {
      navigate({ to: "/product/$id", params: { id: product.id } });
      return;
    }
    cart.add(product.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }
  const lowStock = !product.hasVariants && product.stock > 0 && product.stock <= 5;
  const outOfStock = !product.hasVariants && product.stock <= 0;
  const displayPrice = product.hasVariants && product.minVariantPrice != null ? product.minVariantPrice : product.price;
  return (
    <Link to="/product/$id" params={{ id: product.id }} className="group block">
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
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-destructive text-destructive-foreground px-2.5 py-1 text-[11px] font-semibold tracking-wide">
            Out of stock
          </span>
        )}
        {!outOfStock && lowStock && (
          <span className="absolute right-3 top-3 rounded-full bg-accent text-accent-foreground px-2.5 py-1 text-[11px] font-semibold tracking-wide">
            Only {product.stock} left
          </span>
        )}
        <button
          onClick={quickAdd}
          disabled={outOfStock}
          aria-label={product.hasVariants ? "Choose options" : "Add to cart"}
          className="absolute right-3 bottom-3 grid h-10 w-10 place-items-center rounded-full bg-foreground text-background opacity-0 group-hover:opacity-100 transition-all hover:scale-110 disabled:opacity-40"
        >
          {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{product.category}</p>
          <h3 className="mt-0.5 text-sm font-medium leading-snug truncate">{product.name}</h3>
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3 w-3 fill-accent text-accent" />
            <span>{product.rating}</span>
            <span>· {product.reviews}</span>
          </div>
        </div>
        <p className="font-display text-base font-semibold whitespace-nowrap">
          {product.hasVariants && <span className="text-xs text-muted-foreground font-normal mr-1">From</span>}
          {format(displayPrice)}
        </p>
      </div>
      <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> Kigali & nearby</span>
        {!product.hasVariants && !outOfStock && (
          <span className="inline-flex items-center gap-1"><Package className="h-3 w-3" /> {product.stock} left in stock</span>
        )}
        {product.hasVariants && (
          <span className="inline-flex items-center gap-1"><Package className="h-3 w-3" /> Multiple options</span>
        )}
      </div>
    </Link>
  );
}
