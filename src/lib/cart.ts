import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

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

async function getUserId() {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

async function syncRemote(items: CartItem[]) {
  const uid = await getUserId();
  if (!uid) return;
  // Replace remote cart with local snapshot
  await supabase.from("cart_items").delete().eq("user_id", uid);
  if (items.length) {
    await supabase
      .from("cart_items")
      .insert(items.map((i) => ({ user_id: uid, product_id: i.id, quantity: i.qty })));
  }
}

export async function mergeFromRemoteOnLogin() {
  const uid = await getUserId();
  if (!uid) return;
  const local = read();
  const { data } = await supabase.from("cart_items").select("product_id, quantity").eq("user_id", uid);
  const merged = new Map<string, number>();
  for (const i of local) merged.set(i.id, (merged.get(i.id) ?? 0) + i.qty);
  for (const r of data ?? []) merged.set(r.product_id, Math.max(merged.get(r.product_id) ?? 0, r.quantity));
  const result = Array.from(merged.entries()).map(([id, qty]) => ({ id, qty }));
  write(result);
  await syncRemote(result);
}

export type CartLine = {
  product: { id: string; name: string; price: number; image: string; category: string };
  qty: number;
};

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [lines, setLines] = useState<CartLine[]>([]);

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

  useEffect(() => {
    let active = true;
    if (items.length === 0) { setLines([]); return; }
    (async () => {
      const ids = items.map((i) => i.id);
      const { data } = await supabase.from("products").select("id,name,price,image,category").in("id", ids);
      if (!active) return;
      const { imageFor } = await import("./products");
      const map = new Map((data ?? []).map((p) => [p.id as string, p]));
      const next: CartLine[] = items
        .map((i) => {
          const p = map.get(i.id);
          if (!p) return null;
          return {
            product: { id: p.id, name: p.name, price: Number(p.price), image: imageFor(p.image), category: p.category },
            qty: i.qty,
          };
        })
        .filter(Boolean) as CartLine[];
      setLines(next);
    })();
    return () => { active = false; };
  }, [items]);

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
    void syncRemote(items);
  },
  setQty(id: string, qty: number) {
    const items = read().map((i) => (i.id === id ? { ...i, qty } : i)).filter((i) => i.qty > 0);
    write(items);
    void syncRemote(items);
  },
  remove(id: string) {
    const items = read().filter((i) => i.id !== id);
    write(items);
    void syncRemote(items);
  },
  clear() {
    write([]);
    void syncRemote([]);
  },
};
