import { Link } from "@tanstack/react-router";
import { Search, ShoppingBag, Heart, Globe, Menu, User, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";


export function Navbar() {
  const [lang, setLang] = useState<"EN" | "RW" | "FR">("EN");
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => setIsAdmin(Boolean(data)));
  }, [user]);


  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-lg font-semibold">z</div>
          <span className="font-display text-xl font-semibold tracking-tight">zedshop</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-muted-foreground">
          <Link to="/shop" className="hover:text-foreground transition-colors">Shop</Link>
          <a href="/#categories" className="hover:text-foreground transition-colors">Categories</a>
          <a href="/#trust" className="hover:text-foreground transition-colors">Why us</a>
          <Link to="/supplier" className="hover:text-foreground transition-colors">Become a supplier</Link>
        </nav>

        <div className="ml-auto hidden md:flex items-center gap-2 rounded-full border border-border bg-card pl-4 pr-1 py-1 w-72">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            placeholder="Search baskets, coffee, leather…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setLang(lang === "EN" ? "RW" : lang === "RW" ? "FR" : "EN")}
            className="hidden sm:flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Switch language"
          >
            <Globe className="h-4 w-4" /> {lang}
          </button>
          <button className="rounded-full p-2.5 hover:bg-muted transition-colors" aria-label="Wishlist">
            <Heart className="h-5 w-5" />
          </button>
          {isAdmin && (
            <Link to="/admin" className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-2 text-xs font-semibold hover:bg-primary/15 transition-colors" aria-label="Admin">
              <Shield className="h-4 w-4" /> Admin
            </Link>
          )}
          <Link to={user ? "/account" : "/auth"} className="rounded-full p-2.5 hover:bg-muted transition-colors" aria-label={user ? "Account" : "Sign in"}>
            <User className="h-5 w-5" />
          </Link>
          <Link to="/cart" className="relative rounded-full p-2.5 hover:bg-muted transition-colors" aria-label="Cart">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">{count}</span>
            )}
          </Link>

          <button onClick={() => setOpen(!open)} className="lg:hidden rounded-full p-2.5 hover:bg-muted" aria-label="Menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-border bg-background animate-fade-up">
          <div className="container-page flex flex-col py-4 gap-2 text-sm font-medium">
            <Link to="/shop" onClick={() => setOpen(false)} className="py-2">Shop</Link>
            <a href="/#categories" onClick={() => setOpen(false)} className="py-2">Categories</a>
            <a href="/#trust" onClick={() => setOpen(false)} className="py-2">Why us</a>
            <Link to="/supplier" onClick={() => setOpen(false)} className="py-2">Become a supplier</Link>
          </div>
        </div>
      )}
    </header>
  );
}
