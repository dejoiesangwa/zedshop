import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "EN" | "RW" | "FR";

// Dictionary keyed by English source string.
const DICT: Record<string, { RW: string; FR: string }> = {
  // nav
  "Shop": { RW: "Gura", FR: "Boutique" },
  "Categories": { RW: "Ibyiciro", FR: "Catégories" },
  "Why us": { RW: "Impamvu twe", FR: "Pourquoi nous" },
  "Become a supplier": { RW: "Ba umucuruzi", FR: "Devenir fournisseur" },
  "Search baskets, coffee, leather…": { RW: "Shakisha ibikoresho, ikawa, uruhu…", FR: "Rechercher paniers, café, cuir…" },
  "Account": { RW: "Konti", FR: "Compte" },
  "Sign in": { RW: "Injira", FR: "Se connecter" },
  "Cart": { RW: "Igitebo", FR: "Panier" },
  "Wishlist": { RW: "Ibyifuzo", FR: "Favoris" },
  "Menu": { RW: "Menu", FR: "Menu" },
  "Switch language": { RW: "Hindura ururimi", FR: "Changer de langue" },
  "Toggle theme": { RW: "Hindura insanganyamatsiko", FR: "Changer le thème" },
  // home
  "Escrow-protected · Mobile Money": { RW: "Birinzwe na escrow · Mobile Money", FR: "Protégé par séquestre · Mobile Money" },
  "Goods from makers you can": { RW: "Ibicuruzwa biva ku bahanga ushobora", FR: "Des produits d'artisans que vous pouvez" },
  "actually trust": { RW: "kwizera koko", FR: "vraiment faire confiance" },
  "Every product on zedshop is sourced from a verified supplier and shipped under our buyer protection. One storefront, one promise.": {
    RW: "Buri gicuruzwa kuri zedshop kiva ku mucuruzi wemejwe kandi gitangwa kurinda umuguzi. Iduka rimwe, isezerano rimwe.",
    FR: "Chaque produit sur zedshop provient d'un fournisseur vérifié et est expédié sous notre protection acheteur. Une boutique, une promesse.",
  },
  "Search": { RW: "Shakisha", FR: "Rechercher" },
  "Shop now": { RW: "Gura ubu", FR: "Acheter maintenant" },
  "Create an account": { RW: "Fungura konti", FR: "Créer un compte" },
  "Verified buyers": { RW: "Abaguzi bemejwe", FR: "Acheteurs vérifiés" },
  "Approved suppliers": { RW: "Abacuruzi bemejwe", FR: "Fournisseurs approuvés" },
  "Avg. rating": { RW: "Ipima rusange", FR: "Note moyenne" },
  "Shop by category": { RW: "Gura mu byiciro", FR: "Acheter par catégorie" },
  "All": { RW: "Byose", FR: "Tout" },
  "items": { RW: "ibintu", FR: "articles" },
  "Curated weekly": { RW: "Bitoranywa buri cyumweru", FR: "Sélectionné chaque semaine" },
  "Featured products": { RW: "Ibicuruzwa byihariye", FR: "Produits en vedette" },
  "View all": { RW: "Reba byose", FR: "Voir tout" },
  "Why zedshop": { RW: "Impamvu zedshop", FR: "Pourquoi zedshop" },
  "Trust isn't a feature. It's the product.": { RW: "Icyizere si igice. Ni igicuruzwa.", FR: "La confiance n'est pas une fonctionnalité. C'est le produit." },
  "We sit between buyers and suppliers so nobody has to take a leap of faith.": {
    RW: "Twicara hagati y'abaguzi n'abacuruzi kugira ngo nta n'umwe ugomba kugira icyizere gusa.",
    FR: "Nous nous plaçons entre acheteurs et fournisseurs pour que personne n'ait à se fier au hasard.",
  },
  "Mobile Money escrow": { RW: "Escrow ya Mobile Money", FR: "Séquestre Mobile Money" },
  "Your payment is held until you confirm delivery — never sent to suppliers directly.": {
    RW: "Amafaranga yawe afatwa kugeza wemeje ko warangiye — ntahabwa abacuruzi mu buryo butaziguye.",
    FR: "Votre paiement est conservé jusqu'à la confirmation de livraison — jamais envoyé directement aux fournisseurs.",
  },
  "Live delivery tracking": { RW: "Gukurikirana itangwa nyaryo", FR: "Suivi de livraison en direct" },
  "Watch your order move on a live map from pickup to your doorstep.": {
    RW: "Reba uko itumiza ryawe rigenda ku ikarita nyayo kuva ryafatwa kugeza ku rugi rwawe.",
    FR: "Suivez votre commande sur une carte en direct, de la collecte à votre porte.",
  },
  "Verified suppliers only": { RW: "Abacuruzi bemejwe gusa", FR: "Fournisseurs vérifiés uniquement" },
  "Every supplier passes ID, phone, and trust-score review before they can propose products.": {
    RW: "Buri mucuruzi anyura mu isuzuma ry'indangamuntu, telefoni, n'amanota y'icyizere mbere y'uko atanga ibicuruzwa.",
    FR: "Chaque fournisseur passe un contrôle d'identité, de téléphone et de score de confiance avant de proposer des produits.",
  },
  "Trending this week": { RW: "Bikundwa iki cyumweru", FR: "Tendances cette semaine" },
  "For makers": { RW: "Ku bahanga", FR: "Pour les artisans" },
  "Have products to sell? We'll do the selling.": { RW: "Ufite ibicuruzwa byo kugurisha? Tuzabigurisha.", FR: "Des produits à vendre ? Nous nous occupons de la vente." },
  "Propose your products through chat. We list, sell, ship, and pay you out — minus a transparent commission.": {
    RW: "Tanga ibicuruzwa byawe binyuze mu kiganiro. Twandika, dugurisha, dutanga, kandi tukakwishyura — twakuyemo komisiyo isobanutse.",
    FR: "Proposez vos produits par chat. Nous listons, vendons, expédions et vous payons — moins une commission transparente.",
  },
  "Apply as supplier": { RW: "Saba kuba umucuruzi", FR: "Postuler comme fournisseur" },
  "See how it works": { RW: "Reba uko bikora", FR: "Voir comment ça marche" },
  // how it works
  "How it works": { RW: "Uko bikora", FR: "Comment ça marche" },
  "A simple, safe path from browsing to your doorstep.": { RW: "Inzira yoroshye, irinzwe kuva mu kureba kugeza ku rugi rwawe.", FR: "Un parcours simple et sûr de la navigation à votre porte." },
  "1. Browse & order": { RW: "1. Reba & utumize", FR: "1. Parcourir & commander" },
  "Pick from verified suppliers and add to cart. No middlemen, no haggling.": {
    RW: "Hitamo ku bacuruzi bemejwe wongere mu gitebo. Nta babiri bo hagati, nta gucuruzanya.",
    FR: "Choisissez parmi des fournisseurs vérifiés et ajoutez au panier. Sans intermédiaires, sans marchandage.",
  },
  "2. Pay into escrow": { RW: "2. Ishyura muri escrow", FR: "2. Payer en séquestre" },
  "Pay with Mobile Money or Airtel Money. Funds are held by zedshop — not sent to the supplier yet.": {
    RW: "Ishyura na Mobile Money cyangwa Airtel Money. Amafaranga afatwa na zedshop — ntiyoherejwe ku mucuruzi nayo.",
    FR: "Payez via Mobile Money ou Airtel Money. Les fonds sont conservés par zedshop — pas encore envoyés au fournisseur.",
  },
  "3. Supplier ships, we track": { RW: "3. Umucuruzi yohereza, twirebera", FR: "3. Le fournisseur expédie, nous suivons" },
  "The supplier prepares and hands off to our courier. You watch every status update in real time.": {
    RW: "Umucuruzi ategura akabihereza umukozi wacu. Ureba buri kuvugurura mu gihe nyacyo.",
    FR: "Le fournisseur prépare et remet au coursier. Vous voyez chaque mise à jour en temps réel.",
  },
  "4. Confirm & we release payment": { RW: "4. Emeza naho twishyure umucuruzi", FR: "4. Confirmer et nous libérons le paiement" },
  "Once you confirm delivery, escrow releases funds to the supplier. If anything goes wrong, open a dispute.": {
    RW: "Igihe wemeje ko byagezweho, escrow itanga amafaranga ku mucuruzi. Niba hari ikitagenze neza, fungura ikirego.",
    FR: "Une fois la livraison confirmée, le séquestre libère les fonds. En cas de problème, ouvrez un litige.",
  },
  // shop sort
  "Filters": { RW: "Mushyira mu byiciro", FR: "Filtres" },
  "Newest": { RW: "Nshya", FR: "Nouveautés" },
  "Best sellers": { RW: "Bigurishwa cyane", FR: "Meilleures ventes" },
  "Recommended": { RW: "Birasabwa", FR: "Recommandés" },
  "Trending": { RW: "Bikundwa", FR: "Tendances" },
  "Sort": { RW: "Tondeka", FR: "Trier" },
  "All products": { RW: "Ibicuruzwa byose", FR: "Tous les produits" },
  "Catalog": { RW: "Katalogi", FR: "Catalogue" },
  "Every item is sourced from a verified supplier and shipped under buyer protection.": {
    RW: "Buri kintu kiva ku mucuruzi wemejwe kandi gitangwa kurinda umuguzi.",
    FR: "Chaque article provient d'un fournisseur vérifié et est expédié sous protection acheteur.",
  },
  // footer
  "A trusted marketplace where independent makers reach buyers through one premium storefront.": {
    RW: "Isoko ryizewe aho abahanga bigenga bagera ku baguzi binyuze mu iduka rimwe ry'umutungo.",
    FR: "Une place de marché de confiance où les artisans indépendants atteignent les acheteurs via une seule boutique premium.",
  },
  "Suppliers": { RW: "Abacuruzi", FR: "Fournisseurs" },
  "Company": { RW: "Sosiyete", FR: "Entreprise" },
  "Contact": { RW: "Twandikire", FR: "Contact" },
  "Follow us": { RW: "Dukurikire", FR: "Suivez-nous" },
  "About": { RW: "Kuri twe", FR: "À propos" },
  "Buyer protection": { RW: "Kurinda umuguzi", FR: "Protection acheteur" },
  "Track order": { RW: "Kurikirana itumiza", FR: "Suivre la commande" },
  "FAQ": { RW: "Ibibazo bikunze kubazwa", FR: "FAQ" },
  "Home": { RW: "Ahabanza", FR: "Accueil" },
  "Kitchen": { RW: "Igikoni", FR: "Cuisine" },
  "Bags": { RW: "Imifuka", FR: "Sacs" },
  "Pantry": { RW: "Ububiko bw'ibiribwa", FR: "Garde-manger" },
  "Payouts": { RW: "Kwishyurwa", FR: "Paiements" },
  "Trust score": { RW: "Amanota y'icyizere", FR: "Score de confiance" },
  // faq page
  "Frequently asked questions": { RW: "Ibibazo bikunze kubazwa", FR: "Questions fréquentes" },
  "Everything you need to know about buying, selling, escrow and delivery on zedshop.": {
    RW: "Ibyo ukeneye kumenya ku byerekeye kugura, kugurisha, escrow no gutanga kuri zedshop.",
    FR: "Tout ce qu'il faut savoir sur l'achat, la vente, le séquestre et la livraison sur zedshop.",
  },
};

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (s: string) => string }>({
  lang: "EN",
  setLang: () => {},
  t: (s) => s,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("EN");

  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("zedshop.lang")) as Lang | null;
    if (saved) setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("zedshop.lang", l); } catch {}
  };

  const t = (s: string) => (lang === "EN" ? s : DICT[s]?.[lang] ?? s);

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);
