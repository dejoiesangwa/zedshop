import { Link, useNavigate } from "@tanstack/react-router";
import { Search, ShoppingCart, Heart, Globe, Menu, User, Sun, Moon, ChevronDown, Shield, DollarSign } from "lucide-react";
import { NotificationBell } from "@/components/site/NotificationBell";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useT, type Lang } from "@/lib/i18n";
import { useCurrency, type Currency } from "@/lib/currency";

const LANGS: { code: Lang; label: string }[] = [
  { code: "EN", label: "English" },
  { code: "RW", label: "Kinyarwanda" },
  { code: "FR", label: "Français" },
];

const CURRENCIES: { code: Currency; label: string }[] = [
  { code: "USD", label: "US Dollar" },
  { code: "EUR", label: "Euro" },
  { code: "RWF", label: "Rwandan Franc" },
];

export function Navbar() {
  const { lang, setLang, t } = useT();
  const { theme, toggle } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [curOpen, setCurOpen] = useState(false);
  const [q, setQ] = useState("");
  const { count } = useCart();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const langRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
      if (curRef.current && !curRef.current.contains(e.target as Node)) setCurOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const v = q.trim();
    navigate({ to: "/shop", search: v ? { q: v } : {} });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-lg font-semibold">z</div>
          <span className="font-display text-xl font-semibold tracking-tight">zedshop</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted-foreground whitespace-nowrap">
          <Link to="/shop" className="hover:text-foreground transition-colors">{t("Shop")}</Link>
          <Link to="/about" className="hover:text-foreground transition-colors">{t("About")}</Link>
          <Link to="/how-it-works" className="hover:text-foreground transition-colors">{t("How it works")}</Link>
          <Link to="/track" className="hover:text-foreground transition-colors">{t("Track order")}</Link>
          <Link to="/contact" search={{ type: "contact" }} className="hover:text-foreground transition-colors">{t("Contact")}</Link>
          {isAdmin && (
            <Link to="/admin" className="inline-flex items-center gap-1 text-primary hover:opacity-80">
              <Shield className="h-3.5 w-3.5" /> {t("Admin")}
            </Link>
          )}
        </nav>


        <form onSubmit={submitSearch} className="ml-auto hidden md:flex items-center gap-2 rounded-full border border-border bg-card pl-4 pr-1 py-1 w-72">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("Search baskets, coffee, leather…")}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" className="rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium hover:bg-[var(--primary-glow)] transition-colors">{t("Search")}</button>
        </form>

        <div className="flex items-center gap-1">
          <button
            onClick={toggle}
            className="rounded-full p-2.5 hover:bg-muted transition-colors"
            aria-label={t("Toggle theme")}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <div className="relative hidden sm:block" ref={langRef}>
            <button
              onClick={() => setLangOpen((o) => !o)}
              className="flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label={t("Switch language")}
            >
              <Globe className="h-4 w-4" /> {lang} <ChevronDown className="h-3 w-3" />
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-xl border border-border bg-popover shadow-[var(--shadow-soft)] overflow-hidden animate-fade-up">
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => { setLang(l.code); setLangOpen(false); }}
                    className={`flex w-full items-center justify-between px-3 py-2.5 text-sm hover:bg-muted transition-colors ${lang === l.code ? "text-primary font-semibold" : ""}`}
                  >
                    <span>{l.label}</span>
                    <span className="text-xs text-muted-foreground">{l.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative hidden sm:block" ref={curRef}>
            <button
              onClick={() => setCurOpen((o) => !o)}
              className="flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Switch currency"
            >
              <DollarSign className="h-4 w-4" /> {currency} <ChevronDown className="h-3 w-3" />
            </button>
            {curOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-xl border border-border bg-popover shadow-[var(--shadow-soft)] overflow-hidden animate-fade-up">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => { setCurrency(c.code); setCurOpen(false); }}
                    className={`flex w-full items-center justify-between px-3 py-2.5 text-sm hover:bg-muted transition-colors ${currency === c.code ? "text-primary font-semibold" : ""}`}
                  >
                    <span>{c.label}</span>
                    <span className="text-xs text-muted-foreground">{c.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>


          {user && <NotificationBell userId={user.id} />}
          <Link to={user ? "/wishlist" : "/auth"} className="rounded-full p-2.5 hover:bg-muted transition-colors" aria-label={t("Wishlist")}>
            <Heart className="h-5 w-5" />
          </Link>
          {user ? (
            <Link to="/account" className="rounded-full p-2.5 hover:bg-muted transition-colors" aria-label={t("Account")}>
              <User className="h-5 w-5" />
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-2 ml-1 whitespace-nowrap">
              <Link to="/auth" className="rounded-full px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors">
                {t("Login")}
              </Link>
              <Link to="/auth" className="rounded-full bg-primary text-primary-foreground px-4 py-2 text-xs font-semibold hover:bg-[var(--primary-glow)] transition-colors">
                {t("Sign up")}
              </Link>
            </div>
          )}
          <Link to="/cart" className="relative rounded-full p-2.5 hover:bg-muted transition-colors" aria-label={t("Cart")}>
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">{count}</span>
            )}
          </Link>

          <button onClick={() => setOpen(!open)} className="lg:hidden rounded-full p-2.5 hover:bg-muted" aria-label={t("Menu")}>
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-border bg-background animate-fade-up">
          <div className="container-page flex flex-col py-4 gap-2 text-sm font-medium">
            <form onSubmit={submitSearch} className="flex items-center gap-2 rounded-full border border-border bg-card pl-4 pr-1 py-1 mb-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search baskets, coffee, leather…")} className="flex-1 bg-transparent text-sm outline-none" />
              <button type="submit" className="rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs">{t("Search")}</button>
            </form>
            <Link to="/shop" onClick={() => setOpen(false)} className="py-2">{t("Shop")}</Link>
            <Link to="/about" onClick={() => setOpen(false)} className="py-2">{t("About")}</Link>
            <Link to="/how-it-works" onClick={() => setOpen(false)} className="py-2">{t("How it works")}</Link>
            <Link to="/track" onClick={() => setOpen(false)} className="py-2">{t("Track order")}</Link>
            <Link to="/contact" search={{ type: "contact" }} onClick={() => setOpen(false)} className="py-2">{t("Contact")}</Link>
            {isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="py-2 text-primary">{t("Admin")}</Link>}
          </div>
        </div>
      )}
    </header>
  );
}
