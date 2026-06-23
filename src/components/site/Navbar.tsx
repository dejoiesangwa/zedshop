import { Link, useNavigate } from "@tanstack/react-router";
import { Search, ShoppingBag, Heart, Globe, Menu, User, Shield } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useLang, type Lang } from "@/lib/i18n";


export function Navbar() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const langRef = useRef<HTMLDivElement>(null);
  const { count } = useCart();
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => setIsAdmin(Boolean(data)));
  }, [user]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    navigate({ to: "/shop", search: term ? { q: term } : {} });
  }

  const langs: Lang[] = ["EN", "RW", "FR"];

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-lg font-semibold">z</div>
          <span className="font-display text-xl font-semibold tracking-tight">zedshop</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-muted-foreground">
          <Link to="/shop" className="hover:text-foreground transition-colors">{t("shop")}</Link>
          <a href="/#categories" className="hover:text-foreground transition-colors">{t("categories")}</a>
          <a href="/#trust" className="hover:text-foreground transition-colors">{t("whyUs")}</a>
          <Link to="/supplier" className="hover:text-foreground transition-colors">{t("becomeSupplier")}</Link>
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden md:flex items-center gap-2 rounded-full border border-border bg-card pl-4 pr-1 py-1 w-72">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" className="rounded-full bg-primary text-primary-foreground text-xs font-medium px-3 py-1.5">Go</button>
        </form>

        <div className="flex items-center gap-1">
          <div ref={langRef} className="relative hidden sm:block">
            <button
              onClick={() => setLangOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Switch language"
            >
              <Globe className="h-4 w-4" /> {lang}
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-32 rounded-xl border border-border bg-popover shadow-lg overflow-hidden">
                {langs.map((l) => (
                  <button
                    key={l}
                    onClick={() => { setLang(l); setLangOpen(false); }}
                    className={`block w-full text-left px-3 py-2 text-xs font-medium hover:bg-muted ${lang === l ? "text-primary" : ""}`}
                  >
                    {l === "EN" ? "English" : l === "RW" ? "Kinyarwanda" : "Français"}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="rounded-full p-2.5 hover:bg-muted transition-colors" aria-label={t("wishlist")}>
            <Heart className="h-5 w-5" />
          </button>
          {isAdmin && (
            <Link to="/admin" className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-2 text-xs font-semibold hover:bg-primary/15 transition-colors" aria-label="Admin">
              <Shield className="h-4 w-4" /> {t("admin")}
            </Link>
          )}
          <Link to={user ? "/account" : "/auth"} className="rounded-full p-2.5 hover:bg-muted transition-colors" aria-label={user ? t("account") : t("signIn")}>
            <User className="h-5 w-5" />
          </Link>
          <Link to="/cart" className="relative rounded-full p-2.5 hover:bg-muted transition-colors" aria-label={t("cart")}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">{count}</span>
            )}
          </Link>

          <button onClick={() => setOpen(!open)} className="lg:hidden rounded-full p-2.5 hover:bg-muted" aria-label={t("menu")}>
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-border bg-background animate-fade-up">
          <div className="container-page flex flex-col py-4 gap-2 text-sm font-medium">
            <form onSubmit={(e) => { submitSearch(e); setOpen(false); }} className="flex items-center gap-2 rounded-full border border-border bg-card pl-4 pr-1 py-1 mb-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("searchPlaceholder")} className="flex-1 bg-transparent text-sm outline-none" />
              <button type="submit" className="rounded-full bg-primary text-primary-foreground text-xs font-medium px-3 py-1.5">Go</button>
            </form>
            <Link to="/shop" onClick={() => setOpen(false)} className="py-2">{t("shop")}</Link>
            <a href="/#categories" onClick={() => setOpen(false)} className="py-2">{t("categories")}</a>
            <a href="/#trust" onClick={() => setOpen(false)} className="py-2">{t("whyUs")}</a>
            <Link to="/supplier" onClick={() => setOpen(false)} className="py-2">{t("becomeSupplier")}</Link>
            <div className="flex gap-2 pt-2">
              {langs.map((l) => (
                <button key={l} onClick={() => setLang(l)} className={`rounded-full border border-border px-3 py-1.5 text-xs font-semibold ${lang === l ? "bg-primary text-primary-foreground border-primary" : ""}`}>{l}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
