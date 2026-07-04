import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const KEY = "zedshop.cart.v2";

export type CartItem = {
  productId: string;
  variantId: string | null;
  variantLabel: string | null;
  qty: number;
};

function itemKey(i: { productId: string; variantId: string | null }) {
  return `${i.productId}:${i.variantId ?? ""}`;
}

function read(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
    // migrate old v1 shape
    const oldRaw = localStorage.getItem("zedshop.cart.v1");
    if (oldRaw) {
      const old = JSON.parse(oldRaw) as { id: string; qty: number }[];
      const migrated: CartItem[] = old.map((o) => ({ productId: o.id, variantId: null, variantLabel: null, qty: o.qty }));
      localStorage.setItem(KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch { /* ignore */ }
  return [];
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
  await supabase.from("cart_items").delete().eq("user_id", uid);
  if (items.length) {
    await supabase.from("cart_items").insert(
      items.map((i) => ({
        user_id: uid,
        product_id: i.productId,
        quantity: i.qty,
        variant_id: i.variantId,
        variant_label: i.variantLabel,
      })),
    );
  }
}

export async function mergeFromRemoteOnLogin() {
  const uid = await getUserId();
  if (!uid) return;
  const local = read();
  const { data } = await supabase
    .from("cart_items")
    .select("product_id, quantity, variant_id, variant_label")
    .eq("user_id", uid);
  const merged = new Map<string, CartItem>();
  for (const i of local) merged.set(itemKey(i), { ...i });
  for (const r of data ?? []) {
    const item: CartItem = {
      productId: r.product_id as string,
      variantId: r.variant_id as string | null,
      variantLabel: r.variant_label as string | null,
      qty: r.quantity as number,
    };
    const k = itemKey(item);
    const cur = merged.get(k);
    merged.set(k, cur ? { ...item, qty: Math.max(cur.qty, item.qty) } : item);
  }
  const result = Array.from(merged.values());
  write(result);
  await syncRemote(result);
}

export type CartLine = {
  key: string;
  product: { id: string; name: string; price: number; image: string; category: string };
  variantId: string | null;
  variantLabel: string | null;
  unitPrice: number;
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
      const productIds = Array.from(new Set(items.map((i) => i.productId)));
      const variantIds = items.map((i) => i.variantId).filter((v): v is string => !!v);
      const [{ data: products }, variantsRes] = await Promise.all([
        supabase.from("products").select("id,name,price,image,image_url,category").in("id", productIds),
        variantIds.length
          ? supabase.from("product_variants").select("id, price, image_url").in("id", variantIds)
          : Promise.resolve({ data: [] as { id: string; price: number; image_url: string | null }[] }),
      ]);
      if (!active) return;
      const { imageFor } = await import("./products");
      const pmap = new Map((products ?? []).map((p) => [p.id as string, p]));
      const vmap = new Map((variantsRes.data ?? []).map((v) => [v.id as string, v]));
      const next: CartLine[] = items
        .map((i) => {
          const p = pmap.get(i.productId);
          if (!p) return null;
          const v = i.variantId ? vmap.get(i.variantId) : null;
          const unitPrice = v ? Number(v.price) : Number(p.price);
          const image = v?.image_url || p.image_url || imageFor(p.image);
          return {
            key: itemKey(i),
            product: { id: p.id, name: p.name, price: Number(p.price), image, category: p.category },
            variantId: i.variantId,
            variantLabel: i.variantLabel,
            unitPrice,
            qty: i.qty,
          } satisfies CartLine;
        })
        .filter(Boolean) as CartLine[];
      setLines(next);
    })();
    return () => { active = false; };
  }, [items]);

  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  return { items, lines, subtotal, count };
}

export const cart = {
  add(productId: string, qty = 1, opts?: { variantId?: string | null; variantLabel?: string | null }) {
    const items = read();
    const variantId = opts?.variantId ?? null;
    const variantLabel = opts?.variantLabel ?? null;
    const k = `${productId}:${variantId ?? ""}`;
    const existing = items.find((i) => itemKey(i) === k);
    if (existing) existing.qty += qty;
    else items.push({ productId, variantId, variantLabel, qty });
    write(items);
    void syncRemote(items);
  },
  setQty(key: string, qty: number) {
    const items = read().map((i) => (itemKey(i) === key ? { ...i, qty } : i)).filter((i) => i.qty > 0);
    write(items);
    void syncRemote(items);
  },
  remove(key: string) {
    const items = read().filter((i) => itemKey(i) !== key);
    write(items);
    void syncRemote(items);
  },
  clear() {
    write([]);
    void syncRemote([]);
  },
};
