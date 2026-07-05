import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/lib/auth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Loader2, Package, Users, DollarSign, MessageCircle, Plus, Trash2, Pencil, Shield, ArrowRight, X,
  CheckCircle2, AlertTriangle, Tag, Upload, Check, Mail, Settings as SettingsIcon, Save,
} from "lucide-react";
import { SETTING_KEYS, fetchSettings, saveSetting, type SettingKey } from "@/lib/settings";

import type { OrderRow, OrderItemRow } from "@/lib/api";
import {
  advanceOrder, confirmDelivery,
  fetchCategories, createCategory,
  fetchSuppliers, upsertSupplier, deleteSupplier,
  fetchDisputes, updateDispute,
  uploadProductImage,
} from "@/lib/api";
import { fetchVariants, saveVariants, type ProductVariant } from "@/lib/variants";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin · zedshop" }] }),
  component: AdminPage,
});

type Tab = "overview" | "orders" | "products" | "categories" | "suppliers" | "clients" | "messages" | "applications" | "disputes" | "settings";

function AdminPage() {
  const { t } = useT();
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate({ to: "/" });
  }, [loading, user, isAdmin, navigate]);

  if (loading || !user || !isAdmin) {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  const tabs: [Tab, string, React.ComponentType<{ className?: string }>][] = [
    ["overview", t("Dashboard"), Shield],
    ["orders", t("Orders"), Package],
    ["products", t("Products"), Tag],
    ["categories", t("Categories"), Tag],
    ["suppliers", t("Suppliers"), Users],
    ["clients", t("Clients"), Users],
    ["messages", t("Messages"), Mail],
    ["applications", t("Supplier inquiries"), MessageCircle],
    ["disputes", t("Disputes"), AlertTriangle],
    ["settings", t("Settings"), SettingsIcon],
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" /> {t("Admin")}</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">{t("Admin dashboard")}</h1>
        <p className="mt-3 text-muted-foreground">{t("Manage products, orders, suppliers and disputes.")}</p>
      </section>

      <section className="container-page pb-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {tabs.map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shrink-0 transition-colors ${tab === id ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground"}`}
            >
              <Icon className="h-3.5 w-3.5" />{label}
            </button>
          ))}
        </div>
      </section>

      <section className="container-page pb-20">
        {tab === "overview" && <OverviewTab />}
        {tab === "orders" && <OrdersTab />}
        {tab === "products" && <ProductsTab />}
        {tab === "categories" && <CategoriesTab />}
        {tab === "suppliers" && <SuppliersTab />}
        {tab === "clients" && <ClientsTab />}
        {tab === "messages" && <InquiriesTab kind="contact" />}
        {tab === "applications" && <InquiriesTab kind="supplier" />}
        {tab === "disputes" && <DisputesTab />}
        {tab === "settings" && <SettingsTab />}


      </section>
      <Footer />
    </div>
  );
}

function OverviewTab() {
  const { t } = useT();
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [orders, products, msgs, sup, users, disputes] = await Promise.all([
        supabase.from("orders").select("status,total"),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("supplier_inquiries").select("id,kind,status"),
        supabase.from("suppliers").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("disputes").select("id,status"),
      ]);
      const list = (orders.data ?? []) as { status: string; total: number | string }[];
      const allMsgs = (msgs.data ?? []) as { kind: string; status: string }[];
      const dl = (disputes.data ?? []) as { status: string }[];
      return {
        ordersCount: list.length,
        revenue: list.reduce((s, o) => s + Number(o.total), 0),
        inEscrow: list.filter((o) => o.status === "paid_escrow").length,
        delivered: list.filter((o) => o.status === "delivered").length,
        products: products.count ?? 0,
        suppliers: sup.count ?? 0,
        openContact: allMsgs.filter((m) => m.kind === "contact" && m.status === "new").length,
        openApplications: allMsgs.filter((m) => m.kind === "supplier" && m.status === "new").length,
        openDisputes: dl.filter((d) => d.status === "open").length,
        users: users.count ?? 0,
      };
    },
  });

  const cards = [
    { label: t("Revenue"), val: `$${(stats?.revenue ?? 0).toFixed(2)}`, icon: DollarSign },
    { label: t("Orders"), val: stats?.ordersCount ?? 0, icon: Package },
    { label: t("In escrow"), val: stats?.inEscrow ?? 0, icon: Shield },
    { label: t("Delivered"), val: stats?.delivered ?? 0, icon: CheckCircle2 },
    { label: t("Products"), val: stats?.products ?? 0, icon: Tag },
    { label: t("Suppliers"), val: stats?.suppliers ?? 0, icon: Users },
    { label: t("Customers"), val: stats?.users ?? 0, icon: Users },
    { label: t("Open messages"), val: stats?.openContact ?? 0, icon: Mail },
    { label: t("New applications"), val: stats?.openApplications ?? 0, icon: MessageCircle },
    { label: t("Open disputes"), val: stats?.openDisputes ?? 0, icon: AlertTriangle },
  ];

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{c.label}</p>
            <c.icon className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold">{c.val}</p>
        </div>
      ))}
    </div>
  );
}

// ============== ORDERS ==============

const ORDER_STEPS: { key: OrderRow["status"]; label: string }[] = [
  { key: "paid_escrow", label: "Paid · in escrow" },
  { key: "preparing", label: "Preparing" },
  { key: "out_for_delivery", label: "Shipping" },
  { key: "delivered", label: "Delivered" },
];

function OrderStepper({ order, onAdvance, onRelease }: { order: OrderRow; onAdvance: (to: OrderRow["status"]) => void; onRelease: () => void }) {
  const { t } = useT();
  const currentIdx = ORDER_STEPS.findIndex((s) => s.key === order.status);
  return (
    <div className="mt-4">
      <div className="flex items-center">
        {ORDER_STEPS.map((s, i) => {
          const done = i <= currentIdx;
          const next = i === currentIdx + 1;
          return (
            <div key={s.key} className="flex-1 flex items-center">
              <button
                disabled={!next && !done}
                onClick={() => next && onAdvance(s.key)}
                className={`group flex flex-col items-center gap-1 ${next ? "cursor-pointer" : "cursor-default"}`}
              >
                <span className={`grid h-9 w-9 place-items-center rounded-full border-2 text-xs font-semibold transition-colors ${
                  done ? "bg-primary border-primary text-primary-foreground" :
                  next ? "border-primary text-primary group-hover:bg-primary/10" :
                  "border-border text-muted-foreground"
                }`}>
                  {done ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span className={`text-[10px] text-center ${done ? "text-foreground font-medium" : "text-muted-foreground"}`}>{t(s.label)}</span>
              </button>
              {i < ORDER_STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${i < currentIdx ? "bg-primary" : "bg-border"}`} />}
            </div>
          );
        })}
      </div>
      {order.status === "delivered" && (
        <button onClick={onRelease} className="mt-5 w-full rounded-full bg-primary text-primary-foreground py-2.5 text-sm font-medium hover:bg-[var(--primary-glow)]">
          {t("Release escrow to supplier")}
        </button>
      )}
    </div>
  );
}

function OrdersTab() {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: orders = [] } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
      return (data ?? []) as OrderRow[];
    },
  });
  const [open, setOpen] = useState<OrderRow | null>(null);
  const { data: items = [] } = useQuery({
    queryKey: ["admin-order-items", open?.id],
    queryFn: async () => {
      if (!open) return [];
      const { data } = await supabase.from("order_items").select("*").eq("order_id", open.id);
      return (data ?? []) as OrderItemRow[];
    },
    enabled: !!open,
  });

  async function advance(o: OrderRow, to: OrderRow["status"]) {
    await advanceOrder(o.id, to);
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
    setOpen({ ...o, status: to });
  }
  async function release(o: OrderRow) {
    await confirmDelivery(o.id, Number(o.total));
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  }

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-5 py-3">#</th>
              <th className="text-left px-5 py-3">{t("Customer")}</th>
              <th className="text-left px-5 py-3">{t("Status")}</th>
              <th className="text-right px-5 py-3">{t("Total")}</th>
              <th className="text-left px-5 py-3">{t("Date")}</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-border hover:bg-muted/40">
                <td className="px-5 py-3 font-mono text-xs">{o.id.slice(0, 8).toUpperCase()}</td>
                <td className="px-5 py-3">{o.full_name}<br /><span className="text-xs text-muted-foreground">{o.phone}</span></td>
                <td className="px-5 py-3"><span className="rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-[11px] font-semibold">{o.status}</span></td>
                <td className="px-5 py-3 text-right font-medium">${Number(o.total).toFixed(2)}</td>
                <td className="px-5 py-3 text-muted-foreground text-xs">{new Date(o.created_at).toLocaleString()}</td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => setOpen(o)} className="inline-flex items-center gap-1 text-primary text-xs font-medium">{t("Open")} <ArrowRight className="h-3 w-3" /></button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-muted-foreground">{t("No orders yet.")}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => setOpen(null)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-background rounded-3xl border border-border w-full max-w-xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{t("Order")} #{open.id.slice(0, 8).toUpperCase()}</p>
                <h3 className="font-display text-2xl font-semibold">${Number(open.total).toFixed(2)}</h3>
              </div>
              <button onClick={() => setOpen(null)} className="rounded-full p-2 hover:bg-muted"><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{open.full_name} · {open.phone}<br />{open.address}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {items.map((i) => (
                <li key={i.id} className="flex justify-between border-t border-border pt-2">
                  <span>{i.name} × {i.quantity}</span>
                  <span>${(Number(i.unit_price) * i.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <OrderStepper order={open} onAdvance={(to) => advance(open, to)} onRelease={() => release(open)} />
          </div>
        </div>
      )}
    </div>
  );
}

// ============== PRODUCTS ==============

type DbProductRow = {
  id: string; name: string; category: string; price: number | string;
  image: string; image_url: string | null;
  rating: number | string; reviews_count: number;
  badge: string | null; description: string; stock: number;
  discount_percent?: number | null;
};

function ProductsTab() {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: products = [] } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("*").order("created_at", { ascending: true });
      return (data ?? []) as DbProductRow[];
    },
  });
  const [editing, setEditing] = useState<DbProductRow | "new" | null>(null);

  async function remove(id: string) {
    if (!confirm(t("Delete this product?"))) return;
    await supabase.from("products").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-[var(--primary-glow)]">
          <Plus className="h-4 w-4" /> {t("Add product")}
        </button>
      </div>
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3"></th>
              <th className="text-left px-5 py-3">{t("Name")}</th>
              <th className="text-left px-5 py-3">{t("Category")}</th>
              <th className="text-right px-5 py-3">{t("Price")}</th>
              <th className="text-right px-5 py-3">{t("Stock")}</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-5 py-3">
                  {p.image_url && <img src={p.image_url} alt="" className="h-10 w-10 rounded-lg object-cover" />}
                </td>
                <td className="px-5 py-3">{p.name}</td>
                <td className="px-5 py-3 text-muted-foreground">{p.category}</td>
                <td className="px-5 py-3 text-right">${Number(p.price).toFixed(2)}</td>
                <td className="px-5 py-3 text-right">{p.stock}</td>
                <td className="px-5 py-3 text-right flex justify-end gap-2">
                  <button onClick={() => setEditing(p)} aria-label={t("Edit")} className="grid h-8 w-8 place-items-center rounded-full hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(p.id)} aria-label={t("Delete")} className="grid h-8 w-8 place-items-center rounded-full hover:bg-muted text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductEditor
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { qc.invalidateQueries({ queryKey: ["admin-products"] }); qc.invalidateQueries({ queryKey: ["products"] }); setEditing(null); }}
        />
      )}
    </div>
  );
}

type VariantDraft = {
  size: string; color: string; color_hex: string;
  price: number; stock: number; sku: string; image_url: string;
};

function ProductEditor({ initial, onClose, onSaved }: { initial: DbProductRow | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(initial?.image_url ?? null);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState<string>(initial?.category ?? "");
  const [newCat, setNewCat] = useState("");
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [loadedVariants, setLoadedVariants] = useState(false);

  const { data: cats = [], refetch: refetchCats } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  useEffect(() => { if (!category && cats[0]) setCategory(cats[0].name); }, [cats, category]);

  useEffect(() => {
    if (!initial || loadedVariants) return;
    fetchVariants(initial.id).then((vs) => {
      setVariants(vs.map((v) => ({
        size: v.size ?? "", color: v.color ?? "", color_hex: v.color_hex ?? "",
        price: v.price, stock: v.stock, sku: v.sku ?? "", image_url: v.image_url ?? "",
      })));
      setLoadedVariants(true);
    });
  }, [initial, loadedVariants]);

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setErr(null);
    try {
      const url = await uploadProductImage(file);
      setImageUrl(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
    setUploading(false);
  }

  async function addCategoryInline() {
    if (!newCat.trim()) return;
    try {
      const c = await createCategory(newCat);
      setNewCat("");
      await refetchCats();
      setCategory(c.name);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const f = new FormData(e.currentTarget);
    const base = {
      name: String(f.get("name") ?? ""),
      category,
      price: Number(f.get("price") ?? 0),
      image: String(f.get("image") ?? "p1"),
      image_url: imageUrl,
      description: String(f.get("description") ?? ""),
      stock: Number(f.get("stock") ?? 0),
      rating: Number(initial?.rating ?? 5),
      reviews_count: initial?.reviews_count ?? 0,
      badge: (String(f.get("badge") ?? "") || null) as string | null,
      discount_percent: Math.max(0, Math.min(90, Number(f.get("discount_percent") ?? 0))),
    };
    const productId = initial ? initial.id : String(f.get("id") ?? "").trim();
    if (!productId) { setErr("Product ID is required."); setBusy(false); return; }
    const { error } = initial
      ? await supabase.from("products").update(base).eq("id", initial.id)
      : await supabase.from("products").insert({ id: productId, ...base });

    if (error) { setErr(error.message); setBusy(false); return; }

    // Save variants (delete all then insert). Safe: only admins can write.
    try {
      const cleaned = variants.filter((v) => v.price > 0 || v.size || v.color);
      await saveVariants(productId, cleaned.map((v, i) => ({
        size: v.size || null,
        color: v.color || null,
        color_hex: v.color_hex || null,
        price: v.price,
        stock: v.stock,
        sku: v.sku || null,
        image_url: v.image_url || null,
        sort_order: i,
      })));
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setBusy(false);
      return;
    }

    onSaved();
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={onSubmit} className="bg-background rounded-3xl border border-border w-full max-w-3xl p-6 space-y-3 max-h-[90vh] overflow-auto">

        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold">{initial ? t("Edit product") : t("Add product")}</h3>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-muted"><X className="h-4 w-4" /></button>
        </div>

        <div>
          <span className="text-xs font-medium text-muted-foreground">{t("Product image")}</span>
          <div className="mt-1.5 flex items-center gap-3">
            <div className="h-20 w-20 rounded-xl bg-muted overflow-hidden grid place-items-center">
              {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : <Upload className="h-5 w-5 text-muted-foreground" />}
            </div>
            <label className="cursor-pointer rounded-full border border-border px-4 py-2 text-xs font-medium hover:bg-muted">
              {uploading ? t("Uploading…") : (imageUrl ? t("Replace image") : t("Upload image"))}
              <input type="file" accept="image/*" onChange={onFileChange} className="hidden" disabled={uploading} />
            </label>
          </div>
        </div>

        <Field label="ID (slug)" name="id" defaultValue={initial?.id ?? ""} required disabled={!!initial} />
        <Field label={t("Name")} name="name" defaultValue={initial?.name ?? ""} required />

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">{t("Category")} *</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
            >
              {cats.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </label>
          <Field label={t("Price")} name="price" type="number" defaultValue={String(initial?.price ?? "")} required />
        </div>

        <div className="flex gap-2 items-end">
          <label className="block flex-1">
            <span className="text-xs font-medium text-muted-foreground">{t("Create new category")}</span>
            <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder={t("e.g. Stationery")} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
          </label>
          <button type="button" onClick={addCategoryInline} className="rounded-full bg-muted px-4 py-2.5 text-xs font-medium hover:bg-foreground hover:text-background">{t("Add")}</button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Field label={t("Stock")} name="stock" type="number" defaultValue={String(initial?.stock ?? 10)} />
          <Field label={t("Discount %")} name="discount_percent" type="number" defaultValue={String((initial as unknown as { discount_percent?: number } | null)?.discount_percent ?? 0)} />
          <Field label="Badge" name="badge" defaultValue={initial?.badge ?? ""} />
        </div>
        <Field label={t("Fallback image key (p1-p6)")} name="image" defaultValue={initial?.image ?? "p1"} required />
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">{t("Description")}</span>
          <textarea name="description" defaultValue={initial?.description ?? ""} rows={3} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
        </label>

        <VariantsPanel variants={variants} setVariants={setVariants} basePrice={Number(initial?.price ?? 0)} />

        {err && <p className="text-sm text-destructive">{err}</p>}
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-full border border-border py-3 text-sm">{t("Cancel")}</button>
          <button disabled={busy} className="flex-1 rounded-full bg-primary text-primary-foreground py-3 text-sm font-medium disabled:opacity-50">{busy ? t("Saving…") : t("Save")}</button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, name, type = "text", defaultValue, required, disabled }: { label: string; name: string; type?: string; defaultValue?: string; required?: boolean; disabled?: boolean }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}{required && " *"}</span>
      <input name={name} type={type} required={required} disabled={disabled} defaultValue={defaultValue} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary disabled:opacity-60" />
    </label>
  );
}

function VariantsPanel({ variants, setVariants, basePrice }: { variants: VariantDraft[]; setVariants: (v: VariantDraft[]) => void; basePrice: number }) {
  const [bulkSizes, setBulkSizes] = useState("");
  function updateRow(i: number, patch: Partial<VariantDraft>) {
    setVariants(variants.map((v, idx) => idx === i ? { ...v, ...patch } : v));
  }
  function addRow() {
    setVariants([...variants, { size: "", color: "", color_hex: "", price: basePrice || 0, stock: 0, sku: "", image_url: "" }]);
  }
  function removeRow(i: number) {
    setVariants(variants.filter((_, idx) => idx !== i));
  }
  function generateFromSizes() {
    const parts = bulkSizes.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return;
    const rows = parts.map((s) => ({ size: s, color: "", color_hex: "", price: basePrice || 0, stock: 0, sku: "", image_url: "" }));
    setVariants([...variants, ...rows]);
    setBulkSizes("");
  }
  return (
    <div className="rounded-2xl border border-dashed border-border p-4 bg-muted/30">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="font-medium text-sm">Variants (optional)</p>
          <p className="text-xs text-muted-foreground">Sizes, colors, per-variant pricing & stock. Leave empty for a single-SKU product.</p>
        </div>
        <button type="button" onClick={addRow} className="inline-flex items-center gap-1 rounded-full bg-foreground text-background px-3 py-1.5 text-xs font-medium">
          <Plus className="h-3.5 w-3.5" /> Add variant
        </button>
      </div>

      {variants.length === 0 && (
        <div className="flex gap-2 items-end mb-3">
          <label className="flex-1">
            <span className="text-xs text-muted-foreground">Quick add sizes (e.g. 37,38,39,40 or S,M,L,XL)</span>
            <input value={bulkSizes} onChange={(e) => setBulkSizes(e.target.value)} placeholder="37, 38, 39, 40" className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
          </label>
          <button type="button" onClick={generateFromSizes} className="rounded-full bg-primary text-primary-foreground px-4 py-2 text-xs font-medium">Generate</button>
        </div>
      )}

      {variants.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-muted-foreground">
              <tr>
                <th className="text-left py-2 px-2">Size</th>
                <th className="text-left py-2 px-2">Color</th>
                <th className="text-left py-2 px-2">Hex</th>
                <th className="text-right py-2 px-2">Price</th>
                <th className="text-right py-2 px-2">Stock</th>
                <th className="text-left py-2 px-2">SKU</th>
                <th className="py-2 px-2"></th>
              </tr>
            </thead>
            <tbody>
              {variants.map((v, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="py-1.5 px-2"><input value={v.size} onChange={(e) => updateRow(i, { size: e.target.value })} className="w-16 rounded-md border border-border bg-background px-2 py-1.5" /></td>
                  <td className="py-1.5 px-2"><input value={v.color} onChange={(e) => updateRow(i, { color: e.target.value })} className="w-20 rounded-md border border-border bg-background px-2 py-1.5" /></td>
                  <td className="py-1.5 px-2"><input type="color" value={v.color_hex || "#000000"} onChange={(e) => updateRow(i, { color_hex: e.target.value })} className="w-8 h-8 rounded" /></td>
                  <td className="py-1.5 px-2"><input type="number" step="0.01" value={v.price} onChange={(e) => updateRow(i, { price: Number(e.target.value) })} className="w-20 rounded-md border border-border bg-background px-2 py-1.5 text-right" /></td>
                  <td className="py-1.5 px-2"><input type="number" value={v.stock} onChange={(e) => updateRow(i, { stock: Number(e.target.value) })} className="w-16 rounded-md border border-border bg-background px-2 py-1.5 text-right" /></td>
                  <td className="py-1.5 px-2"><input value={v.sku} onChange={(e) => updateRow(i, { sku: e.target.value })} className="w-24 rounded-md border border-border bg-background px-2 py-1.5" /></td>
                  <td className="py-1.5 px-2 text-right">
                    <button type="button" onClick={() => removeRow(i)} className="text-destructive hover:opacity-80"><Trash2 className="h-3.5 w-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============== CATEGORIES ==============

function CategoriesTab() {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const [name, setName] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function add() {
    if (!name.trim()) return;
    try {
      await createCategory(name);
      setName("");
      qc.invalidateQueries({ queryKey: ["categories"] });
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }
  async function remove(id: string) {
    if (!confirm(t("Delete this category?"))) return;
    await supabase.from("categories").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["categories"] });
  }

  return (
    <div className="grid md:grid-cols-[1fr_320px] gap-6">
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="text-left px-5 py-3">{t("Name")}</th><th className="text-left px-5 py-3">{t("Slug")}</th><th className="px-5 py-3"></th></tr>
          </thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <td className="px-5 py-3 font-medium">{c.name}</td>
                <td className="px-5 py-3 text-muted-foreground">{c.slug}</td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => remove(c.id)} className="grid h-8 w-8 ml-auto place-items-center rounded-full hover:bg-muted text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            ))}
            {cats.length === 0 && <tr><td colSpan={3} className="px-5 py-10 text-center text-muted-foreground">{t("No categories yet.")}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5 h-fit">
        <h3 className="font-display text-lg font-semibold">{t("Create new category")}</h3>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Category name")} className="mt-3 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
        {err && <p className="mt-2 text-xs text-destructive">{err}</p>}
        <button onClick={add} className="mt-3 w-full rounded-full bg-primary text-primary-foreground py-2.5 text-sm font-medium hover:bg-[var(--primary-glow)]">{t("Add category")}</button>
      </div>
    </div>
  );
}

// ============== SUPPLIERS ==============

function SuppliersTab() {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: suppliers = [] } = useQuery({ queryKey: ["admin-suppliers"], queryFn: fetchSuppliers });
  const [editing, setEditing] = useState<null | "new" | typeof suppliers[number]>(null);

  function refresh() { qc.invalidateQueries({ queryKey: ["admin-suppliers"] }); }

  async function setStatus(id: string, status: string) {
    await upsertSupplier({ id, name: suppliers.find((s) => s.id === id)?.name ?? "—", status });
    refresh();
  }
  async function remove(id: string) {
    if (!confirm(t("Remove this supplier?"))) return;
    await deleteSupplier(id);
    refresh();
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-[var(--primary-glow)]">
          <Plus className="h-4 w-4" /> {t("Add supplier")}
        </button>
      </div>
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left px-5 py-3">{t("Name")}</th>
              <th className="text-left px-5 py-3">{t("Contact")}</th>
              <th className="text-left px-5 py-3">{t("Category")}</th>
              <th className="text-left px-5 py-3">{t("Status")}</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.id} className="border-t border-border">
                <td className="px-5 py-3">
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.location ?? "—"}</p>
                </td>
                <td className="px-5 py-3 text-xs">
                  {s.email && <a href={`mailto:${s.email}`} className="block hover:text-primary">{s.email}</a>}
                  {s.phone && <a href={`tel:${s.phone}`} className="block hover:text-primary text-muted-foreground">{s.phone}</a>}
                </td>
                <td className="px-5 py-3 text-muted-foreground">{s.category ?? "—"}</td>
                <td className="px-5 py-3">
                  <select value={s.status} onChange={(e) => setStatus(s.id, e.target.value)} className="rounded-full bg-muted text-xs font-semibold px-3 py-1 outline-none">
                    <option value="pending">{t("Pending")}</option>
                    <option value="approved">{t("Approved")}</option>
                    <option value="suspended">{t("Suspended")}</option>
                  </select>
                </td>
                <td className="px-5 py-3 text-right flex justify-end gap-2">
                  <button onClick={() => setEditing(s)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(s.id)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-muted text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            ))}
            {suppliers.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">{t("No suppliers yet.")}</td></tr>}
          </tbody>
        </table>
      </div>

      {editing && (
        <SupplierEditor
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { refresh(); setEditing(null); }}
        />
      )}
    </div>
  );
}

function SupplierEditor({ initial, onClose, onSaved }: { initial: { id: string; name: string; email: string | null; phone: string | null; location: string | null; category: string | null; status: string; notes: string | null } | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useT();
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const f = new FormData(e.currentTarget);
    try {
      await upsertSupplier({
        id: initial?.id,
        name: String(f.get("name") ?? ""),
        email: String(f.get("email") ?? "") || null,
        phone: String(f.get("phone") ?? "") || null,
        location: String(f.get("location") ?? "") || null,
        category: String(f.get("category") ?? "") || null,
        status: String(f.get("status") ?? "pending"),
        notes: String(f.get("notes") ?? "") || null,
      });
      onSaved();
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={onSubmit} className="bg-background rounded-3xl border border-border w-full max-w-lg p-6 space-y-3 max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold">{initial ? t("Edit supplier") : t("Add supplier")}</h3>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-muted"><X className="h-4 w-4" /></button>
        </div>
        <Field label={t("Name")} name="name" defaultValue={initial?.name ?? ""} required />
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("Email")} name="email" type="email" defaultValue={initial?.email ?? ""} />
          <Field label={t("Phone")} name="phone" type="tel" defaultValue={initial?.phone ?? ""} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("Location")} name="location" defaultValue={initial?.location ?? ""} />
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">{t("Category")}</span>
            <select name="category" defaultValue={initial?.category ?? ""} className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary">
              <option value="">—</option>
              {cats.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">{t("Status")}</span>
          <select name="status" defaultValue={initial?.status ?? "pending"} className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary">
            <option value="pending">{t("Pending")}</option>
            <option value="approved">{t("Approved")}</option>
            <option value="suspended">{t("Suspended")}</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">{t("Notes")}</span>
          <textarea name="notes" defaultValue={initial?.notes ?? ""} rows={3} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
        </label>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-full border border-border py-3 text-sm">{t("Cancel")}</button>
          <button disabled={busy} className="flex-1 rounded-full bg-primary text-primary-foreground py-3 text-sm font-medium disabled:opacity-50">{busy ? t("Saving…") : t("Save")}</button>
        </div>
      </form>
    </div>
  );
}

// ============== INQUIRIES (contact messages + supplier applications) ==============

type Inquiry = { id: string; full_name: string; whatsapp: string; email: string; message: string; status: string; kind: string; created_at: string };

function InquiriesTab({ kind }: { kind: "contact" | "supplier" }) {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: inquiries = [] } = useQuery({
    queryKey: ["admin-inquiries", kind],
    queryFn: async () => {
      const { data } = await supabase.from("supplier_inquiries").select("*").eq("kind", kind).order("created_at", { ascending: false });
      return (data ?? []) as Inquiry[];
    },
  });

  async function close(id: string) {
    await supabase.from("supplier_inquiries").update({ status: "closed" }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-inquiries", kind] });
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {inquiries.length === 0 && <p className="text-sm text-muted-foreground col-span-full text-center py-10">{kind === "contact" ? t("No messages yet.") : t("No supplier applications yet.")}</p>}
      {inquiries.map((i) => (
        <div key={i.id} className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-lg font-semibold">{i.full_name}</p>
              <p className="text-xs text-muted-foreground">{new Date(i.created_at).toLocaleString()}</p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${i.status === "new" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{t(i.status === "new" ? "New" : "Closed")}</span>
          </div>
          <div className="mt-3 text-xs text-muted-foreground space-y-1">
            <a href={`mailto:${i.email}`} className="block hover:text-primary">✉ {i.email}</a>
            <a href={`tel:${i.whatsapp}`} className="block hover:text-primary">☎ {i.whatsapp}</a>
          </div>
          <p className="mt-3 text-sm whitespace-pre-wrap">{i.message}</p>
          {i.status !== "closed" && (
            <button onClick={() => close(i.id)} className="mt-4 text-xs font-medium text-primary hover:underline">{t("Mark as handled")}</button>
          )}
        </div>
      ))}
    </div>
  );
}

// ============== DISPUTES ==============

function DisputesTab() {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: disputes = [] } = useQuery({ queryKey: ["admin-disputes"], queryFn: fetchDisputes });

  async function setStatus(id: string, status: string) {
    await updateDispute(id, { status });
    qc.invalidateQueries({ queryKey: ["admin-disputes"] });
  }
  async function setResolution(id: string, resolution: string) {
    await updateDispute(id, { resolution, status: "resolved" });
    qc.invalidateQueries({ queryKey: ["admin-disputes"] });
  }

  return (
    <div className="space-y-3">
      {disputes.length === 0 && <p className="text-sm text-muted-foreground text-center py-10">{t("No disputes opened. Buyers can flag an order from the tracking page.")}</p>}
      {disputes.map((d) => (
        <div key={d.id} className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">{t("Order")} {d.order_id ? `#${d.order_id.slice(0, 8).toUpperCase()}` : "—"}</p>
              <h3 className="font-display text-lg font-semibold mt-1">{d.reason}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{new Date(d.created_at).toLocaleString()}</p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${d.status === "open" ? "bg-destructive/10 text-destructive" : d.status === "resolved" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{d.status}</span>
          </div>
          {d.details && <p className="mt-3 text-sm whitespace-pre-wrap">{d.details}</p>}
          {d.resolution && <p className="mt-3 text-xs text-muted-foreground">{t("Resolution")}: {d.resolution}</p>}
          {d.status !== "resolved" && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => setStatus(d.id, "reviewing")} className="rounded-full border border-border px-4 py-2 text-xs">{t("Start review")}</button>
              <button onClick={() => { const r = prompt(t("Refund and close — enter note:")); if (r) setResolution(d.id, `Refunded: ${r}`); }} className="rounded-full bg-primary text-primary-foreground px-4 py-2 text-xs font-medium">{t("Refund buyer")}</button>
              <button onClick={() => { const r = prompt(t("Close in supplier's favor — note:")); if (r) setResolution(d.id, `Supplier favor: ${r}`); }} className="rounded-full bg-muted px-4 py-2 text-xs font-medium">{t("Side with supplier")}</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ============== SETTINGS ==============

const SETTING_GROUPS: { title: string; items: { key: SettingKey; label: string; placeholder: string; type?: string }[] }[] = [
  {
    title: "Contact info",
    items: [
      { key: "contact_email", label: "Support email", placeholder: "support@zedshop.app", type: "email" },
      { key: "contact_phone", label: "Support phone", placeholder: "+250 788 123 456", type: "tel" },
      { key: "contact_address", label: "Address", placeholder: "KG 11 Ave, Kigali" },
      { key: "partnership_whatsapp", label: "Partnership WhatsApp", placeholder: "+250788123456", type: "tel" },
    ],
  },
  {
    title: "Social links (footer)",
    items: [
      { key: "social_instagram", label: "Instagram URL", placeholder: "https://instagram.com/…" },
      { key: "social_facebook", label: "Facebook URL", placeholder: "https://facebook.com/…" },
      { key: "social_twitter", label: "Twitter / X URL", placeholder: "https://twitter.com/…" },
      { key: "social_youtube", label: "YouTube URL", placeholder: "https://youtube.com/@…" },
      { key: "social_linkedin", label: "LinkedIn URL", placeholder: "https://linkedin.com/…" },
    ],
  },
];

function SettingsTab() {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: settings, isLoading } = useQuery({ queryKey: ["admin-settings"], queryFn: fetchSettings });
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      const init: Record<string, string> = {};
      for (const k of SETTING_KEYS) init[k] = settings[k] ?? "";
      setDraft(init);
    }
  }, [settings]);

  async function save(key: SettingKey) {
    setSaving(key);
    try {
      await saveSetting(key, draft[key] ?? "");
      qc.invalidateQueries({ queryKey: ["admin-settings"] });
      qc.invalidateQueries({ queryKey: ["site-settings"] });
      setSaved(key);
      setTimeout(() => setSaved(null), 1800);
    } finally {
      setSaving(null);
    }
  }

  if (isLoading) return <div className="py-20 grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {SETTING_GROUPS.map((group) => (
        <div key={group.title} className="rounded-2xl border border-border bg-card p-6">
          <h3 className="font-display text-lg font-semibold mb-4">{t(group.title)}</h3>
          <div className="space-y-4">
            {group.items.map((it) => (
              <div key={it.key} className="flex items-end gap-2">
                <label className="block flex-1">
                  <span className="text-xs font-medium text-muted-foreground">{t(it.label)}</span>
                  <input
                    type={it.type ?? "text"}
                    value={draft[it.key] ?? ""}
                    onChange={(e) => setDraft({ ...draft, [it.key]: e.target.value })}
                    placeholder={it.placeholder}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </label>
                <button
                  onClick={() => save(it.key)}
                  disabled={saving === it.key}
                  className="rounded-xl bg-primary text-primary-foreground px-3.5 py-2.5 text-xs font-medium hover:bg-[var(--primary-glow)] disabled:opacity-50 inline-flex items-center gap-1"
                >
                  {saving === it.key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : saved === it.key ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                  {t("Save")}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ============== CLIENTS ==============

type ClientRow = { id: string; full_name: string | null; phone: string | null; address: string | null; created_at: string };

function ClientsTab() {
  const { t } = useT();
  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["admin-clients"],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, phone, address, created_at")
        .order("created_at", { ascending: false });
      return (data ?? []) as ClientRow[];
    },
  });

  const { data: orderStats = {} } = useQuery({
    queryKey: ["admin-clients-orders"],
    queryFn: async () => {
      const { data } = await supabase.from("orders").select("user_id,total");
      const map: Record<string, { count: number; spent: number }> = {};
      for (const o of (data ?? []) as { user_id: string; total: number | string }[]) {
        map[o.user_id] = map[o.user_id] ?? { count: 0, spent: 0 };
        map[o.user_id].count += 1;
        map[o.user_id].spent += Number(o.total);
      }
      return map;
    },
  });

  if (isLoading) return <div className="py-20 grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="text-left px-5 py-3">{t("Name")}</th>
            <th className="text-left px-5 py-3">{t("Phone")}</th>
            <th className="text-left px-5 py-3">{t("Address")}</th>
            <th className="text-right px-5 py-3">{t("Orders")}</th>
            <th className="text-right px-5 py-3">{t("Spent")}</th>
            <th className="text-left px-5 py-3">{t("Joined")}</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((c) => {
            const s = orderStats[c.id] ?? { count: 0, spent: 0 };
            return (
              <tr key={c.id} className="border-t border-border">
                <td className="px-5 py-3">
                  <p className="font-medium">{c.full_name || "—"}</p>
                  <p className="text-xs text-muted-foreground font-mono">{c.id.slice(0, 8)}</p>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{c.phone || "—"}</td>
                <td className="px-5 py-3 text-muted-foreground text-xs">{c.address || "—"}</td>
                <td className="px-5 py-3 text-right font-medium">{s.count}</td>
                <td className="px-5 py-3 text-right font-medium">${s.spent.toFixed(2)}</td>
                <td className="px-5 py-3 text-muted-foreground text-xs">{new Date(c.created_at).toLocaleDateString()}</td>
              </tr>
            );
          })}
          {clients.length === 0 && (
            <tr><td colSpan={6} className="px-5 py-10 text-center text-muted-foreground">{t("No clients yet.")}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

