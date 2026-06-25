import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, signOut } from "@/lib/auth";
import { fetchMyOrders, fetchWishlist, type OrderRow } from "@/lib/api";
import { Loader2, Package, LogOut, ArrowRight, LayoutDashboard, Heart, MapPin, Settings as SettingsIcon, ShieldCheck, CheckCircle2, ShoppingBag } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "Account · zedshop" }] }),
  component: AccountPage,
});

type Tab = "dashboard" | "orders" | "wishlist" | "addresses" | "settings";

function AccountPage() {
  const { t } = useT();
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("dashboard");

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  const initials = (profile?.full_name ?? user.email ?? "?").trim()[0]?.toUpperCase();
  const firstName = profile?.full_name?.split(" ")[0] ?? t("Welcome back");

  const NAV: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "dashboard", label: t("Dashboard"), icon: LayoutDashboard },
    { id: "orders", label: t("Orders"), icon: Package },
    { id: "wishlist", label: t("Wishlist"), icon: Heart },
    { id: "addresses", label: t("Addresses"), icon: MapPin },
    { id: "settings", label: t("Settings"), icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page pt-12 pb-6">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">{t("Account")}</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">Hi {firstName}.</h1>
        <p className="mt-3 text-muted-foreground">{t("Your account at a glance.")}</p>
      </section>

      <section className="container-page pb-20 grid lg:grid-cols-[260px_1fr] gap-8 items-start">
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground font-display text-lg">{initials}</div>
              <div className="min-w-0">
                <p className="font-display text-base font-semibold truncate">{profile?.full_name ?? t("Add your name")}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
            <nav className="mt-5 grid gap-1">
              {NAV.map((n) => {
                const active = tab === n.id;
                return (
                  <button
                    key={n.id}
                    onClick={() => setTab(n.id)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    <n.icon className="h-4 w-4" /> {n.label}
                  </button>
                );
              })}
              <button
                onClick={async () => { await signOut(); navigate({ to: "/" }); }}
                className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="h-4 w-4" /> {t("Logout")}
              </button>
            </nav>
          </div>
        </aside>

        <div>
          {tab === "dashboard" && <DashboardTab onGoOrders={() => setTab("orders")} />}
          {tab === "orders" && <OrdersTab />}
          {tab === "wishlist" && <WishlistTab />}
          {tab === "addresses" && <AddressesTab />}
          {tab === "settings" && <SettingsTab />}
        </div>
      </section>
      <Footer />
    </div>
  );
}

const STATUS_LABEL: Record<OrderRow["status"], string> = {
  paid_escrow: "Payment in escrow",
  preparing: "Supplier preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function DashboardTab({ onGoOrders }: { onGoOrders: () => void }) {
  const { t } = useT();
  const { data: orders = [] } = useQuery({ queryKey: ["my-orders"], queryFn: fetchMyOrders });
  const { data: wishlistIds = [] } = useQuery({ queryKey: ["wishlist-mine"], queryFn: fetchWishlist });
  const total = orders.length;
  const inEscrow = orders.filter((o) => o.status === "paid_escrow" || o.status === "preparing" || o.status === "out_for_delivery").length;
  const delivered = orders.filter((o) => o.status === "delivered").length;
  const stats = [
    { label: t("Total orders"), val: total, icon: ShoppingBag },
    { label: t("In escrow"), val: inEscrow, icon: ShieldCheck },
    { label: t("Delivered"), val: delivered, icon: CheckCircle2 },
    { label: t("Saved items"), val: wishlistIds.length, icon: Heart },
  ];
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
              <s.icon className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 font-display text-3xl font-semibold">{s.val}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xl font-semibold">{t("Recent orders")}</h3>
          {orders.length > 0 && (
            <button onClick={onGoOrders} className="text-xs font-medium text-primary inline-flex items-center gap-1">{t("See all orders")} <ArrowRight className="h-3 w-3" /></button>
          )}
        </div>
        {orders.length === 0 ? (
          <EmptyOrders />
        ) : (
          <ul className="divide-y divide-border">
            {orders.slice(0, 4).map((o) => (
              <li key={o.id}>
                <Link to="/track" search={{ id: o.id }} className="flex items-center justify-between py-3 hover:text-primary transition-colors">
                  <div>
                    <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</p>
                    <p className="font-medium">#{o.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display font-semibold">${Number(o.total).toFixed(2)}</p>
                    <span className="text-[11px] text-muted-foreground">{STATUS_LABEL[o.status]}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function OrdersTab() {
  const { t } = useT();
  const { data: orders = [] } = useQuery({ queryKey: ["my-orders"], queryFn: fetchMyOrders });
  if (orders.length === 0) return <EmptyOrders />;
  return (
    <div className="space-y-3">
      <h3 className="font-display text-2xl font-semibold mb-2">{t("Orders")}</h3>
      <ul className="space-y-3">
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
    </div>
  );
}

function EmptyOrders() {
  const { t } = useT();
  return (
    <div className="rounded-2xl border border-dashed border-border p-10 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--cream)]"><Package className="h-6 w-6 text-primary" /></div>
      <p className="mt-4 font-display text-lg">{t("No orders yet")}</p>
      <p className="text-sm text-muted-foreground">{t("When you place an order, it will appear here.")}</p>
      <Link to="/shop" className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium">{t("Browse the shop")} <ArrowRight className="h-4 w-4" /></Link>
    </div>
  );
}

function WishlistTab() {
  const { t } = useT();
  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <h3 className="font-display text-xl font-semibold">{t("Wishlist")}</h3>
      <p className="text-sm text-muted-foreground mt-1">{t("Items you've saved for later.")}</p>
      <Link to="/wishlist" className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium">
        Open full wishlist <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function AddressesTab() {
  const { t } = useT();
  const { user, profile } = useAuth();
  const qc = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  async function save(e: React.FormEvent<HTMLFormElement>) {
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
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1500);
    qc.invalidateQueries();
  }
  return (
    <form onSubmit={save} className="rounded-3xl border border-border bg-card p-6 space-y-4">
      <h3 className="font-display text-xl font-semibold">{t("Delivery address")}</h3>
      <Input label={t("Full name")} name="full_name" defaultValue={profile?.full_name ?? ""} />
      <Input label={t("Phone")} name="phone" defaultValue={profile?.phone ?? ""} />
      <Input label={t("Delivery address")} name="address" defaultValue={profile?.address ?? ""} />
      <div className="flex items-center gap-3">
        <button disabled={saving} className="rounded-full bg-primary text-primary-foreground py-3 px-6 text-sm font-medium hover:bg-[var(--primary-glow)] disabled:opacity-50">
          {saving ? t("Saving…") : t("Save changes")}
        </button>
        {savedFlash && <span className="text-xs text-primary inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> {t("Saved")}</span>}
      </div>
    </form>
  );
}

function SettingsTab() {
  const { t } = useT();
  const { user } = useAuth();
  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-border bg-card p-6">
        <h3 className="font-display text-xl font-semibold">{t("Profile")}</h3>
        <p className="mt-1 text-sm text-muted-foreground">Email: <strong className="text-foreground">{user?.email}</strong></p>
        <p className="mt-1 text-xs text-muted-foreground">Your email is used for sign in and order updates.</p>
      </div>
      <div className="rounded-3xl border border-border bg-card p-6">
        <h3 className="font-display text-xl font-semibold">Password</h3>
        <p className="mt-1 text-sm text-muted-foreground">Use the reset flow to change your password securely.</p>
        <Link to="/forgot-password" className="mt-4 inline-flex items-center gap-2 rounded-full border border-border py-2.5 px-5 text-sm font-medium hover:bg-muted">
          {t("Reset your password")} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function Input({ label, name, defaultValue }: { label: string; name: string; defaultValue?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <input name={name} defaultValue={defaultValue} className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
    </label>
  );
}
