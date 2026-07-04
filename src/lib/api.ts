import { supabase } from "@/integrations/supabase/client";
import { toProduct, type DbProduct, type Product } from "./products";
import { fetchAllVariantsSummary } from "./variants";

export async function fetchProducts(): Promise<Product[]> {
  const [{ data, error }, summary] = await Promise.all([
    supabase.from("products").select("*").order("created_at", { ascending: true }),
    fetchAllVariantsSummary(),
  ]);
  if (error) throw error;
  return (data as DbProduct[]).map((p) => {
    const s = summary.get(p.id);
    return toProduct(p, s ? { hasVariants: true, minVariantPrice: s.minPrice } : undefined);
  });
}

export async function fetchProduct(id: string): Promise<Product | null> {
  const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const summary = await fetchAllVariantsSummary();
  const s = summary.get(id);
  return toProduct(data as DbProduct, s ? { hasVariants: true, minVariantPrice: s.minPrice } : undefined);
}

export type ReviewRow = {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  body: string;
  created_at: string;
  full_name?: string | null;
};

export async function fetchReviews(productId: string): Promise<ReviewRow[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ReviewRow[];
}

export async function addReview(productId: string, rating: number, body: string) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Sign in to leave a review");
  const { error } = await supabase
    .from("reviews")
    .upsert(
      { product_id: productId, user_id: u.user.id, rating, body },
      { onConflict: "product_id,user_id" },
    );
  if (error) throw error;
}

export async function fetchWishlist(): Promise<string[]> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return [];
  const { data, error } = await supabase.from("wishlist").select("product_id").eq("user_id", u.user.id);
  if (error) throw error;
  return (data ?? []).map((r) => r.product_id as string);
}

export async function toggleWishlist(productId: string): Promise<boolean> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Sign in to save items");
  const { data: existing } = await supabase
    .from("wishlist")
    .select("id")
    .eq("user_id", u.user.id)
    .eq("product_id", productId)
    .maybeSingle();
  if (existing) {
    await supabase.from("wishlist").delete().eq("id", existing.id);
    return false;
  }
  await supabase.from("wishlist").insert({ user_id: u.user.id, product_id: productId });
  return true;
}

export type OrderRow = {
  id: string;
  user_id: string;
  status: "paid_escrow" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";
  payment_method: "momo" | "card";
  subtotal: number;
  shipping: number;
  total: number;
  full_name: string;
  phone: string;
  address: string;
  created_at: string;
  updated_at: string;
};

export type OrderItemRow = {
  id: string;
  order_id: string;
  product_id: string;
  name: string;
  image: string;
  unit_price: number;
  quantity: number;
};

export async function createOrder(input: {
  items: { product_id: string; name: string; image: string; unit_price: number; quantity: number; variant_id?: string | null; variant_label?: string | null }[];
  shipping: number;
  payment_method: "momo" | "card";
  full_name: string;
  phone: string;
  address: string;
}) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Sign in to place an order");
  const subtotal = input.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const total = subtotal + input.shipping;

  const { data: order, error: oErr } = await supabase
    .from("orders")
    .insert({
      user_id: u.user.id,
      payment_method: input.payment_method,
      status: "paid_escrow",
      subtotal,
      shipping: input.shipping,
      total,
      full_name: input.full_name,
      phone: input.phone,
      address: input.address,
    })
    .select()
    .single();
  if (oErr || !order) throw oErr ?? new Error("Could not create order");

  const items = input.items.map((i) => ({
    order_id: order.id,
    product_id: i.product_id,
    name: i.name,
    image: i.image,
    unit_price: i.unit_price,
    quantity: i.quantity,
    variant_id: i.variant_id ?? null,
    variant_label: i.variant_label ?? null,
  }));
  const { error: iErr } = await supabase.from("order_items").insert(items);
  if (iErr) throw iErr;

  await supabase.from("escrow_ledger").insert({
    order_id: order.id,
    event: "funds_held",
    amount: total,
    note: `Payment captured via ${input.payment_method.toUpperCase()} and held in escrow`,
  });

  return order as OrderRow;
}

export async function fetchOrder(id: string) {
  const { data: order, error } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!order) return null;
  const { data: items } = await supabase.from("order_items").select("*").eq("order_id", id);
  const { data: ledger } = await supabase
    .from("escrow_ledger")
    .select("*")
    .eq("order_id", id)
    .order("created_at", { ascending: true });
  return {
    order: order as OrderRow,
    items: (items ?? []) as OrderItemRow[],
    ledger: (ledger ?? []) as { id: string; event: string; amount: number | null; note: string | null; created_at: string }[],
  };
}

export async function fetchMyOrders() {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return [];
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", u.user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as OrderRow[];
}

export async function advanceOrder(id: string, to: OrderRow["status"], note?: string) {
  const { error } = await supabase.from("orders").update({ status: to }).eq("id", id);
  if (error) throw error;
  await supabase.from("escrow_ledger").insert({
    order_id: id,
    event: to,
    note: note ?? null,
  });
}

export async function confirmDelivery(id: string, amount: number) {
  await advanceOrder(id, "delivered", "Buyer confirmed delivery");
  await supabase.from("escrow_ledger").insert({
    order_id: id,
    event: "funds_released",
    amount,
    note: "Escrow released to supplier",
  });
}

// === Categories ===
export type Category = { id: string; name: string; slug: string };
export async function fetchCategories(): Promise<Category[]> {
  const { data } = await supabase.from("categories").select("*").order("name");
  return (data ?? []) as Category[];
}
export async function createCategory(name: string) {
  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const { data, error } = await supabase.from("categories").insert({ name: name.trim(), slug }).select().single();
  if (error) throw error;
  return data as Category;
}

// === Suppliers ===
export type Supplier = {
  id: string; name: string; email: string | null; phone: string | null;
  location: string | null; category: string | null; status: string; notes: string | null;
  created_at: string;
};
export async function fetchSuppliers(): Promise<Supplier[]> {
  const { data } = await supabase.from("suppliers").select("*").order("created_at", { ascending: false });
  return (data ?? []) as Supplier[];
}
export async function upsertSupplier(s: Partial<Supplier> & { name: string }) {
  if (s.id) {
    const { error } = await supabase.from("suppliers").update(s).eq("id", s.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from("suppliers").insert(s);
    if (error) throw error;
  }
}
export async function deleteSupplier(id: string) {
  await supabase.from("suppliers").delete().eq("id", id);
}

// === Disputes ===
export type Dispute = {
  id: string; order_id: string | null; user_id: string | null;
  reason: string; details: string | null; status: string; resolution: string | null;
  created_at: string;
};
export async function fetchDisputes(): Promise<Dispute[]> {
  const { data } = await supabase.from("disputes").select("*").order("created_at", { ascending: false });
  return (data ?? []) as Dispute[];
}
export async function updateDispute(id: string, patch: Partial<Dispute>) {
  await supabase.from("disputes").update(patch).eq("id", id);
}

// === Product image upload ===
export async function uploadProductImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("product-images").upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw error;
  // Bucket is private — use a long-lived signed URL so <img> renders.
  const { data, error: sErr } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  if (sErr || !data) throw sErr ?? new Error("Could not sign image URL");
  return data.signedUrl;
}

