import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "EN" | "RW" | "FR";

const dict = {
  EN: {
    shop: "Shop",
    categories: "Categories",
    whyUs: "Why us",
    becomeSupplier: "Become a supplier",
    searchPlaceholder: "Search baskets, coffee, leather…",
    wishlist: "Wishlist",
    cart: "Cart",
    account: "Account",
    signIn: "Sign in",
    admin: "Admin",
    menu: "Menu",
  },
  RW: {
    shop: "Gura",
    categories: "Ibyiciro",
    whyUs: "Kuki twe",
    becomeSupplier: "Ba umucuruzi",
    searchPlaceholder: "Shaka udusoke, ikawa, uruhu…",
    wishlist: "Ibyifuzo",
    cart: "Agafuka",
    account: "Konti",
    signIn: "Injira",
    admin: "Umuyobozi",
    menu: "Menyu",
  },
  FR: {
    shop: "Boutique",
    categories: "Catégories",
    whyUs: "Pourquoi nous",
    becomeSupplier: "Devenir fournisseur",
    searchPlaceholder: "Rechercher paniers, café, cuir…",
    wishlist: "Favoris",
    cart: "Panier",
    account: "Compte",
    signIn: "Connexion",
    admin: "Admin",
    menu: "Menu",
  },
} as const;

export type TKey = keyof typeof dict["EN"];

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string };
const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("EN");
  useEffect(() => {
    const saved = (typeof window !== "undefined" && (localStorage.getItem("lang") as Lang | null)) || null;
    if (saved && ["EN", "RW", "FR"].includes(saved)) setLangState(saved);
  }, []);
  function setLang(l: Lang) {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("lang", l);
  }
  const t = (k: TKey) => dict[lang][k] ?? dict.EN[k];
  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) return { lang: "EN" as Lang, setLang: () => {}, t: (k: TKey) => dict.EN[k] };
  return ctx;
}
