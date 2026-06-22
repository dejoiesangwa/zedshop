import { useEffect, useState } from "react";
import { products, type Product } from "./products";

const KEY = "zedshop.cart.v1";

export type CartItem = { id: string; qty: number };

function read(): CartItem[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}
function write(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("zedshop:cart"));
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    setItems(read());
    const h = () => setItems(read());
    window.addEventListener("zedshop:cart", h);
    window.addEventListener("storage", h);
    return () => {
      window.removeEventListener("zedshop:cart", h);
      window.removeEventListener("storage", h);
    };
  }, []);

  const lines = items
    .map((i) => {
      const product = products.find((p) => p.id === i.id);
      return product ? { product, qty: i.qty } : null;
    })
    .filter(Boolean) as { product: Product; qty: number }[];

  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  return { items, lines, subtotal, count };
}

export const cart = {
  add(id: string, qty = 1) {
    const items = read();
    const existing = items.find((i) => i.id === id);
    if (existing) existing.qty += qty;
    else items.push({ id, qty });
    write(items);
  },
  setQty(id: string, qty: number) {
    const items = read().map((i) => (i.id === id ? { ...i, qty } : i)).filter((i) => i.qty > 0);
    write(items);
  },
  remove(id: string) {
    write(read().filter((i) => i.id !== id));
  },
  clear() { write([]); },
};
