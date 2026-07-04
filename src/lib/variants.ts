import { supabase } from "@/integrations/supabase/client";

export type ProductVariant = {
  id: string;
  product_id: string;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  price: number;
  stock: number;
  sku: string | null;
  image_url: string | null;
  sort_order: number;
};

export async function fetchVariants(productId: string): Promise<ProductVariant[]> {
  const { data, error } = await supabase
    .from("product_variants")
    .select("*")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((v) => ({ ...v, price: Number(v.price) })) as ProductVariant[];
}

export async function fetchAllVariantsSummary(): Promise<Map<string, { count: number; minPrice: number }>> {
  const { data } = await supabase.from("product_variants").select("product_id, price");
  const map = new Map<string, { count: number; minPrice: number }>();
  for (const r of data ?? []) {
    const pid = r.product_id as string;
    const price = Number(r.price);
    const cur = map.get(pid);
    if (!cur) map.set(pid, { count: 1, minPrice: price });
    else map.set(pid, { count: cur.count + 1, minPrice: Math.min(cur.minPrice, price) });
  }
  return map;
}

export function variantLabel(v: Pick<ProductVariant, "size" | "color">): string {
  const parts: string[] = [];
  if (v.size) parts.push(v.size);
  if (v.color) parts.push(v.color);
  return parts.join(" · ");
}

export async function saveVariants(productId: string, variants: Omit<ProductVariant, "id" | "product_id">[], existingIds: string[]): Promise<void> {
  // Simple strategy: delete all then insert (admin only).
  if (existingIds.length) {
    await supabase.from("product_variants").delete().eq("product_id", productId);
  }
  if (variants.length === 0) return;
  const rows = variants.map((v, i) => ({
    product_id: productId,
    size: v.size || null,
    color: v.color || null,
    color_hex: v.color_hex || null,
    price: v.price,
    stock: v.stock,
    sku: v.sku || null,
    image_url: v.image_url || null,
    sort_order: v.sort_order ?? i,
  }));
  const { error } = await supabase.from("product_variants").insert(rows);
  if (error) throw error;
}
