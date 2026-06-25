import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/lib/auth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Package, Users, DollarSign, MessageCircle, Plus, Trash2, Pencil, Shield, ArrowRight, X, CheckCircle2 } from "lucide-react";
import type { OrderRow, OrderItemRow } from "@/lib/api";
import { advanceOrder, confirmDelivery } from "@/lib/api";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin · zedshop" }] }),
  component: AdminPage,
});

type Tab = "overview" | "orders" | "products" | "inquiries";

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

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" /> {t("Admin")}</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">{t("Admin dashboard")}</h1>
        <p className="mt-3 text-muted-foreground">{t("Manage products, orders, suppliers and disputes.")}</p>
      </section>

      <section className="container-page pb-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {([
            ["overview", t("Dashboard")],
            ["orders", t("Orders")],
            ["products", t("Products")],
            ["inquiries", t("Supplier inquiries")],
          ] as [Tab, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 text-sm font-medium shrink-0 transition-colors ${tab === id ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground"}`}
            >{label}</button>
          ))}
        </div>
      </section>

      <section className="container-page pb-20">
        {tab === "overview" && <OverviewTab />}
        {tab === "orders" && <OrdersTab />}
        {tab === "products" && <ProductsTab />}
        {tab === "inquiries" && <InquiriesTab />}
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
      const [orders, products, inquiries, users] = await Promise.all([
        supabase.from("orders").select("status,total"),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("supplier_inquiries").select("id", { count: "exact", head: true }).eq("status", "open"),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
      ]);
      const list = (orders.data ?? []) as { status: string; total: number | string }[];
      const revenue = list.reduce((s, o) => s + Number(o.total), 0);
      return {
        ordersCount: list.length,
        revenue,
        inEscrow: list.filter((o) => o.status === "paid_escrow").length,
        delivered: list.filter((o) => o.status === "delivered").length,
        products: products.count ?? 0,
        inquiries: inquiries.count ?? 0,
        users: users.count ?? 0,
      };
    },
  });

  const cards = [
    { label: t("Revenue"), val: `$${(stats?.revenue ?? 0).toFixed(2)}`, icon: DollarSign },
    { label: t("Orders"), val: stats?.ordersCount ?? 0, icon: Package },
    { label: t("In escrow"), val: stats?.inEscrow ?? 0, icon: Shield },
    { label: t("Delivered"), val: stats?.delivered ?? 0, icon: CheckCircle2 },
    { label: t("Products"), val: stats?.products ?? 0, icon: Package },
    { label: t("Customers"), val: stats?.users ?? 0, icon: Users },
    { label: t("Pending inquiries"), val: stats?.inquiries ?? 0, icon: MessageCircle },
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
    setOpen({ ...o, status: "delivered" });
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
              <tr><td colSpan={6} className="px-5 py-10 text-center text-muted-foreground">No orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => setOpen(null)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-background rounded-3xl border border-border w-full max-w-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Order #{open.id.slice(0, 8).toUpperCase()}</p>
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
            <p className="mt-4 text-xs">{t("Status")}: <strong>{open.status}</strong></p>
            <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
              <button onClick={() => advance(open, "preparing")} className="rounded-full border border-border py-2 hover:bg-muted">{t("Mark preparing")}</button>
              <button onClick={() => advance(open, "out_for_delivery")} className="rounded-full border border-border py-2 hover:bg-muted">{t("Mark shipping")}</button>
              <button onClick={() => advance(open, "delivered")} className="rounded-full border border-border py-2 hover:bg-muted">{t("Mark delivered")}</button>
              <button onClick={() => release(open)} className="rounded-full bg-primary text-primary-foreground py-2 hover:bg-[var(--primary-glow)]">{t("Release escrow")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type DbProductRow = {
  id: string; name: string; category: string; price: number | string;
  image: string; rating: number | string; reviews_count: number;
  badge: string | null; description: string; stock: number;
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
    if (!confirm("Delete this product?")) return;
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

function ProductEditor({ initial, onClose, onSaved }: { initial: DbProductRow | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const f = new FormData(e.currentTarget);
    const payload = {
      id: String(f.get("id") ?? "").trim(),
      name: String(f.get("name") ?? ""),
      category: String(f.get("category") ?? ""),
      price: Number(f.get("price") ?? 0),
      image: String(f.get("image") ?? "p1"),
      description: String(f.get("description") ?? ""),
      stock: Number(f.get("stock") ?? 0),
      rating: Number(initial?.rating ?? 5),
      reviews_count: initial?.reviews_count ?? 0,
      badge: (String(f.get("badge") ?? "") || null) as string | null,
    };
    const { error } = initial
      ? await supabase.from("products").update(payload).eq("id", initial.id)
      : await supabase.from("products").insert(payload);

    if (error) setErr(error.message); else onSaved();
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={onSubmit} className="bg-background rounded-3xl border border-border w-full max-w-lg p-6 space-y-3 max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold">{initial ? t("Edit") : t("Add product")}</h3>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-muted"><X className="h-4 w-4" /></button>
        </div>
        <Field label="ID (slug)" name="id" defaultValue={initial?.id ?? ""} required disabled={!!initial} />
        <Field label={t("Name")} name="name" defaultValue={initial?.name ?? ""} required />
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("Category")} name="category" defaultValue={initial?.category ?? "Home"} required />
          <Field label={t("Price")} name="price" type="number" defaultValue={String(initial?.price ?? "")} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("Stock")} name="stock" type="number" defaultValue={String(initial?.stock ?? 10)} />
          <Field label="Badge" name="badge" defaultValue={initial?.badge ?? ""} />
        </div>
        <Field label={t("Image key (p1-p6)")} name="image" defaultValue={initial?.image ?? "p1"} required />
        <label className="block">
          <span className="text-xs font-medium text-muted-foreground">{t("Description")}</span>
          <textarea name="description" defaultValue={initial?.description ?? ""} rows={3} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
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

function Field({ label, name, type = "text", defaultValue, required, disabled }: { label: string; name: string; type?: string; defaultValue?: string; required?: boolean; disabled?: boolean }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}{required && " *"}</span>
      <input name={name} type={type} required={required} disabled={disabled} defaultValue={defaultValue} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary disabled:opacity-60" />
    </label>
  );
}

type Inquiry = { id: string; full_name: string; whatsapp: string; email: string; message: string; status: string; created_at: string };

function InquiriesTab() {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: inquiries = [] } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: async () => {
      const { data } = await supabase.from("supplier_inquiries").select("*").order("created_at", { ascending: false });
      return (data ?? []) as Inquiry[];
    },
  });

  async function close(id: string) {
    await supabase.from("supplier_inquiries").update({ status: "closed" }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-inquiries"] });
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {inquiries.length === 0 && <p className="text-sm text-muted-foreground">No inquiries yet.</p>}
      {inquiries.map((i) => (
        <div key={i.id} className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-lg font-semibold">{i.full_name}</p>
              <p className="text-xs text-muted-foreground">{new Date(i.created_at).toLocaleString()}</p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${i.status === "open" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{t(i.status === "open" ? "Open" : "Closed")}</span>
          </div>
          <div className="mt-3 text-xs text-muted-foreground space-y-1">
            <a href={`mailto:${i.email}`} className="block hover:text-primary">✉ {i.email}</a>
            <a href={`tel:${i.whatsapp}`} className="block hover:text-primary">☎ {i.whatsapp}</a>
          </div>
          <p className="mt-3 text-sm whitespace-pre-wrap">{i.message}</p>
          {i.status === "open" && (
            <button onClick={() => close(i.id)} className="mt-4 text-xs font-medium text-primary hover:underline">{t("Close inquiry")}</button>
          )}
        </div>
      ))}
    </div>
  );
}
