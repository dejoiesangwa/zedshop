import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, signOut } from "@/lib/auth";
import { fetchMyOrders, type OrderRow } from "@/lib/api";
import { Loader2, Package, MapPin, Phone, User, LogOut, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "Account · zedshop" }] }),
  component: AccountPage,
});

const STATUS_LABEL: Record<OrderRow["status"], string> = {
  paid_escrow: "Payment in escrow",
  preparing: "Supplier preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function AccountPage() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (user) fetchMyOrders().then(setOrders).catch(() => {});
  }, [user]);

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const f = new FormData(e.currentTarget);
    await supabase.from("profiles").update({
      full_name: String(f.get("full_name") ?? ""),
      phone: String(f.get("phone") ?? ""),
      address: String(f.get("address") ?? ""),
    }).eq("id", user.id);
    setSaving(false);
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">Account</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">Hi {profile?.full_name?.split(" ")[0] ?? "there"}.</h1>
        <p className="mt-3 text-muted-foreground">Manage your delivery details and review every order.</p>
      </section>

      <section className="container-page pb-20 grid lg:grid-cols-[360px_1fr] gap-10 items-start">
        <form onSubmit={saveProfile} className="rounded-3xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground font-display text-lg">
              {(profile?.full_name ?? user.email ?? "?")[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-display text-lg font-semibold">{profile?.full_name ?? "Add your name"}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <Field icon={User} label="Full name" name="full_name" defaultValue={profile?.full_name ?? ""} />
          <Field icon={Phone} label="Phone" name="phone" defaultValue={profile?.phone ?? ""} />
          <Field icon={MapPin} label="Delivery address" name="address" defaultValue={profile?.address ?? ""} />
          <button disabled={saving} className="w-full rounded-full bg-primary text-primary-foreground py-3 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors disabled:opacity-50">
            {saving ? "Saving…" : "Save changes"}
          </button>
          <button type="button" onClick={async () => { await signOut(); navigate({ to: "/" }); }} className="flex w-full items-center justify-center gap-2 rounded-full border border-border py-3 text-sm font-medium hover:bg-muted transition-colors">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </form>

        <div>
          <h2 className="font-display text-2xl font-semibold">Your orders</h2>
          {orders.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-border p-10 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--cream)]"><Package className="h-6 w-6 text-primary" /></div>
              <p className="mt-4 font-display text-lg">No orders yet</p>
              <p className="text-sm text-muted-foreground">When you place an order, it will appear here.</p>
              <Link to="/shop" className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium">Browse the shop <ArrowRight className="h-4 w-4" /></Link>
            </div>
          ) : (
            <ul className="mt-6 space-y-3">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link to="/track" search={{ id: o.id }} className="block rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition-colors">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div>
                        <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</p>
                        <p className="font-display text-lg font-semibold">#{o.id.slice(0, 8).toUpperCase()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-lg font-semibold">${Number(o.total).toFixed(2)}</p>
                        <span className="inline-block mt-1 rounded-full bg-primary/10 text-primary text-[11px] font-medium px-2.5 py-0.5">{STATUS_LABEL[o.status]}</span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}

function Field({ icon: Icon, label, name, defaultValue }: { icon: React.ComponentType<{ className?: string }>; label: string; name: string; defaultValue?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-background px-3">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <input name={name} defaultValue={defaultValue} className="flex-1 bg-transparent py-3 text-sm outline-none" />
      </div>
    </label>
  );
}
