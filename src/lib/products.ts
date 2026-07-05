import p1 from "@/assets/p1.jpg";
import p2 from "@/assets/p2.jpg";
import p3 from "@/assets/p3.jpg";
import p4 from "@/assets/p4.jpg";
import p5 from "@/assets/p5.jpg";
import p6 from "@/assets/p6.jpg";

const IMAGES: Record<string, string> = { p1, p2, p3, p4, p5, p6 };
export function imageFor(key: string) {
  return IMAGES[key] ?? p1;
}

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  rating: number;
  reviews: number;
  badge?: string | null;
  description: string;
  createdAt: string;
  stock: number;
  discountPercent: number;
  hasVariants?: boolean;
  minVariantPrice?: number;
};

export type DbProduct = {
  id: string;
  name: string;
  category: string;
  price: number | string;
  image: string;
  rating: number | string;
  reviews_count: number;
  badge: string | null;
  description: string;
  created_at?: string;
  stock?: number | null;
  discount_percent?: number | null;
};

export function toProduct(p: DbProduct & { image_url?: string | null }, extra?: { hasVariants?: boolean; minVariantPrice?: number }): Product {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: Number(p.price),
    image: p.image_url && p.image_url.length > 0 ? p.image_url : imageFor(p.image),
    rating: Number(p.rating),
    reviews: p.reviews_count,
    badge: p.badge ?? undefined,
    description: p.description,
    createdAt: p.created_at ?? new Date(0).toISOString(),
    stock: p.stock ?? 0,
    discountPercent: Number(p.discount_percent ?? 0),
    hasVariants: extra?.hasVariants,
    minVariantPrice: extra?.minVariantPrice,
  };
}

/** Base price (variant-aware) before discount. */
export function basePrice(p: Product): number {
  return p.hasVariants && p.minVariantPrice != null ? p.minVariantPrice : p.price;
}

/** Final displayed price after any product-level discount. */
export function effectivePrice(p: Product): number {
  const b = basePrice(p);
  if (!p.discountPercent) return b;
  return Math.round(b * (1 - p.discountPercent / 100) * 100) / 100;
}

/** Apply discount to a raw unit price (e.g. a variant price). */
export function applyDiscount(unit: number, discountPercent: number): number {
  if (!discountPercent) return unit;
  return Math.round(unit * (1 - discountPercent / 100) * 100) / 100;
}

export const categories = [
  { name: "Home", count: 124 },
  { name: "Kitchen", count: 86 },
  { name: "Bags", count: 52 },
  { name: "Pantry", count: 73 },
  { name: "Textiles", count: 41 },
  { name: "Jewelry", count: 38 },
];
