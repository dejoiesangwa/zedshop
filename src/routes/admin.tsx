import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Loader2, MessageSquare, Package, Settings, ShieldAlert, Check, ExternalLink, Save } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin · zedshop" }] }),
  component: AdminPage,
});

type Inquiry = { id: string; full_name: string; whatsapp: string; email: string; message: string; status: string; created_at: string };
type OrderStatus = "paid_escrow" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";
type AdminOrder = { id: string; status: OrderStatus; total: number; full_name: string; phone: string; address: string; created_at: string };

function AdminPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<"inquiries" | "orders" | "settings">("inquiries");

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate({ to: "/auth" }); return; }
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => setIsAdmin(Boolean(data)));
  }, [user, loading, navigate]);

  if (loading || isAdmin === null) {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <section className="container-page py-24 max-w-xl mx-auto text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-destructive/10"><ShieldAlert className="h-7 w-7 text-destructive" /></div>
          <h1 className="mt-4 font-display text-3xl font-semibold">Admin access only</h1>
          <p className="mt-3 text-sm text-muted-foreground">Your account isn't an admin. Ask the owner to grant the admin role from the database.</p>
          <Link to="/" className="mt-6 inline-block rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium">Back to home</Link>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">Admin dashboard</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">Control room</h1>
        <p className="mt-3 text-muted-foreground">Supplier inquiries, live orders, and store settings — all in one place.</p>

        <div className="mt-8 inline-flex rounded-full bg-muted p-1">
          {[
            { k: "inquiries", l: "Inquiries", i: MessageSquare },
            { k: "orders", l: "Orders", i: Package },
            { k: "settings", l: "Settings", i: Settings },
          ].map((t) => (
            <button key={t.k} onClick={() => setTab(t.k as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${tab === t.k ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              <t.i className="h-4 w-4" /> {t.l}
            </button>
          ))}
        </div>
      </section>

      <section className="container-page pb-20">
        {tab === "inquiries" && <InquiriesTab />}
        {tab === "orders" && <OrdersTab />}
        {tab === "settings" && <SettingsTab />}
      </section>
      <Footer />
    </div>
  );
}

function InquiriesTab() {
  const [rows, setRows] = useState<Inquiry[] | null>(null);
  const [adminWa, setAdminWa] = useState("");

  async function load() {
    const { data } = await supabase.from("supplier_inquiries").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as Inquiry[]);
  }
  useEffect(() => {
    load();
    supabase.from("app_settings").select("value").eq("key", "admin_whatsapp").maybeSingle()
      .then(({ data }) => setAdminWa(data?.value ?? ""));
  }, []);

  async function mark(id: string, status: string) {
    await supabase.from("supplier_inquiries").update({ status }).eq("id", id);
    load();
  }

  if (rows === null) return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
  if (rows.length === 0) return <Empty title="No inquiries yet" body="Supplier form submissions will appear here." />;

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {rows.map((r) => (
        <li key={r.id} className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-lg font-semibold">{r.full_name}</p>
              <p className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${r.status === "new" ? "bg-accent/20 text-accent-foreground" : r.status === "contacted" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{r.status}</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground line-clamp-4 whitespace-pre-wrap">{r.message}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <a href={`https://wa.me/${r.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi ${r.full_name.split(" ")[0]}, thanks for reaching out to zedshop!`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-primary-foreground py-2 font-medium"><MessageSquare className="h-3.5 w-3.5" /> WhatsApp</a>
            <a href={`mailto:${r.email}`} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border py-2 font-medium hover:bg-muted"><ExternalLink className="h-3.5 w-3.5" /> Email</a>
          </div>
          <div className="mt-2 flex gap-2 text-xs">
            {r.status !== "contacted" && <button onClick={() => mark(r.id, "contacted")} className="flex-1 rounded-full border border-border py-1.5 hover:bg-muted">Mark contacted</button>}
            {r.status !== "archived" && <button onClick={() => mark(r.id, "archived")} className="flex-1 rounded-full border border-border py-1.5 hover:bg-muted">Archive</button>}
          </div>
          {adminWa && <p className="mt-3 text-[11px] text-muted-foreground">From: {r.whatsapp} · {r.email}</p>}
        </li>
      ))}
    </ul>
  );
}

function OrdersTab() {
  const [rows, setRows] = useState<AdminOrder[] | null>(null);
  async function load() {
    const { data } = await supabase.from("orders").select("id,status,total,full_name,phone,address,created_at").order("created_at", { ascending: false });
    setRows((data ?? []) as AdminOrder[]);
  }
  useEffect(() => { load(); }, []);

  async function advance(id: string, to: AdminOrder["status"]) {
    await supabase.from("orders").update({ status: to }).eq("id", id);
    await supabase.from("escrow_ledger").insert({ order_id: id, event: to, note: "Updated by admin" });
    load();
  }

  if (rows === null) return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
  if (rows.length === 0) return <Empty title="No orders yet" body="Once buyers checkout, orders show up here." />;

  const next: Record<string, string> = { paid_escrow: "preparing", preparing: "out_for_delivery", out_for_delivery: "delivered" };

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"></th></tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id} className="border-t border-border">
              <td className="px-4 py-3"><Link to="/track" search={{ id: o.id }} className="font-medium hover:text-primary">#{o.id.slice(0, 8).toUpperCase()}</Link><div className="text-[11px] text-muted-foreground">{new Date(o.created_at).toLocaleString()}</div></td>
              <td className="px-4 py-3"><div className="font-medium">{o.full_name}</div><div className="text-[11px] text-muted-foreground">{o.phone}</div></td>
              <td className="px-4 py-3 font-semibold">${Number(o.total).toFixed(2)}</td>
              <td className="px-4 py-3"><span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-medium">{o.status}</span></td>
              <td className="px-4 py-3 text-right">
                {next[o.status] && <button onClick={() => advance(o.id, next[o.status] as AdminOrder["status"])} className="inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium"><Check className="h-3.5 w-3.5" /> Advance</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SettingsTab() {
  const [wa, setWa] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    supabase.from("app_settings").select("key,value").in("key", ["admin_whatsapp", "admin_email"]).then(({ data }) => {
      for (const row of data ?? []) {
        if (row.key === "admin_whatsapp") setWa(row.value ?? "");
        if (row.key === "admin_email") setEmail(row.value ?? "");
      }
    });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await supabase.from("app_settings").upsert([
      { key: "admin_whatsapp", value: wa, updated_at: new Date().toISOString() },
      { key: "admin_email", value: email, updated_at: new Date().toISOString() },
    ], { onConflict: "key" });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <form onSubmit={save} className="max-w-lg rounded-3xl border border-border bg-card p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold">Contact settings</h2>
        <p className="text-sm text-muted-foreground">Where supplier inquiries are sent.</p>
      </div>
      <label className="block">
        <span className="text-xs font-medium text-muted-foreground">Admin WhatsApp number (with country code)</span>
        <input value={wa} onChange={(e) => setWa(e.target.value)} placeholder="260970000000" className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary transition-colors" />
        <p className="mt-1 text-[11px] text-muted-foreground">Digits only or with +. Used for the wa.me deep link.</p>
      </label>
      <label className="block">
        <span className="text-xs font-medium text-muted-foreground">Admin email</span>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hello@zedshop.app" className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary transition-colors" />
      </label>
      <button disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors disabled:opacity-60">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
        {saving ? "Saving…" : saved ? "Saved" : "Save settings"}
      </button>
    </form>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-border p-12 text-center">
      <p className="font-display text-xl font-semibold">{title}</p>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
