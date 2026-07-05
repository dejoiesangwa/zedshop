import { Link, useNavigate } from "@tanstack/react-router";
import { Star, ShoppingCart, Zap, Package } from "lucide-react";
import { useState } from "react";
import { basePrice, effectivePrice, type Product } from "@/lib/products";
import { cart } from "@/lib/cart";
import { useCurrency } from "@/lib/currency";

export function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);
  const { format } = useCurrency();
  const navigate = useNavigate();

  const outOfStock = !product.hasVariants && product.stock <= 0;
  const lowStock = !product.hasVariants && product.stock > 0 && product.stock <= 5;
  const finalPrice = effectivePrice(product);
  const base = basePrice(product);
  const hasDiscount = product.discountPercent > 0 && !product.hasVariants;

  function addToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (product.hasVariants) {
      navigate({ to: "/product/$id", params: { id: product.id } });
      return;
    }
    cart.add(product.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }
  function buyNow(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (product.hasVariants) {
      navigate({ to: "/product/$id", params: { id: product.id } });
      return;
    }
    cart.add(product.id, 1);
    navigate({ to: "/checkout" });
  }

  return (
    <div className="group block">
      <Link to="/product/$id" params={{ id: product.id }} className="block">
        <div className="relative overflow-hidden rounded-2xl bg-[var(--cream)] aspect-square">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {hasDiscount && (
            <span className="absolute left-3 top-3 rounded-full bg-destructive text-destructive-foreground px-2.5 py-1 text-[11px] font-bold tracking-wide">
              −{product.discountPercent}%
            </span>
          )}
          {!hasDiscount && product.badge && (
            <span className="absolute left-3 top-3 rounded-full bg-background/90 backdrop-blur px-2.5 py-1 text-[11px] font-semibold tracking-wide">
              {product.badge}
            </span>
          )}
          {outOfStock && (
            <span className="absolute right-3 top-3 rounded-full bg-foreground text-background px-2.5 py-1 text-[11px] font-semibold">
              Out of stock
            </span>
          )}
          {!outOfStock && lowStock && (
            <span className="absolute right-3 top-3 rounded-full bg-accent text-accent-foreground px-2.5 py-1 text-[11px] font-semibold">
              Only {product.stock} left
            </span>
          )}
        </div>
        <div className="mt-3">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{product.category}</p>
          <h3 className="mt-0.5 text-sm font-medium leading-snug line-clamp-2 min-h-[2.5rem]">{product.name}</h3>
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3 w-3 fill-accent text-accent" />
            <span>{product.rating}</span>
            <span>· {product.reviews} reviews</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
            {product.hasVariants && (
              <span className="text-xs text-muted-foreground">From</span>
            )}
            <span className="font-display text-lg font-semibold whitespace-nowrap">{format(finalPrice)}</span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">{format(base)}</span>
            )}
          </div>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Package className="h-3 w-3" />
            {product.hasVariants
              ? "Multiple options"
              : outOfStock
                ? "Currently unavailable"
                : `Availability: ${product.stock} in stock`}
          </p>
        </div>
      </Link>
      <div className="mt-3 flex gap-2">
        <button
          onClick={addToCart}
          disabled={outOfStock}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-background hover:bg-muted transition-colors py-2 text-xs font-medium disabled:opacity-40"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          {added ? "Added" : "Add to cart"}
        </button>
        <button
          onClick={buyNow}
          disabled={outOfStock}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-primary-foreground hover:bg-[var(--primary-glow)] transition-colors py-2 text-xs font-semibold disabled:opacity-40"
        >
          <Zap className="h-3.5 w-3.5" />
          Buy now
        </button>
      </div>
    </div>
  );
}
