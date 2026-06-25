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
  "Sign up": { RW: "Iyandikishe", FR: "S'inscrire" },
  "Sign out": { RW: "Sohoka", FR: "Se déconnecter" },
  "Logout": { RW: "Sohoka", FR: "Déconnexion" },
  "Cart": { RW: "Igitebo", FR: "Panier" },
  "Wishlist": { RW: "Ibyifuzo", FR: "Favoris" },
  "Menu": { RW: "Menu", FR: "Menu" },
  "Switch language": { RW: "Hindura ururimi", FR: "Changer de langue" },
  "Toggle theme": { RW: "Hindura insanganyamatsiko", FR: "Changer le thème" },
  "Admin": { RW: "Umuyobozi", FR: "Admin" },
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
  "zedshop sits between you and the supplier. We verify the maker, hold your payment in escrow, and only release it once you've received your order — so every purchase is protected by default.": {
    RW: "zedshop iri hagati yawe n'umucuruzi. Twemeza umuhanga, dufata amafaranga muri escrow, dukayoherereza umucuruzi nyuma yo kwakira itumiza ryawe — ku buryo buri ryigurane ririnzwe.",
    FR: "zedshop se place entre vous et le fournisseur. Nous vérifions l'artisan, conservons votre paiement en séquestre, et ne le libérons qu'à la réception de votre commande — chaque achat est ainsi protégé par défaut.",
  },
  "Start shopping": { RW: "Tangira kugura", FR: "Commencer à acheter" },
  "Read the FAQ": { RW: "Soma FAQ", FR: "Lire la FAQ" },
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
  "Search results for": { RW: "Ibyavuye mu gushakisha", FR: "Résultats pour" },
  "No products match your search.": { RW: "Nta gicuruzwa kihuye n'ubushakashatsi bwawe.", FR: "Aucun produit ne correspond à votre recherche." },
  "Clear search": { RW: "Siba ubushakashatsi", FR: "Effacer la recherche" },
  // footer
  "A trusted marketplace where independent makers reach buyers through one premium storefront.": {
    RW: "Isoko ryizewe aho abahanga bigenga bagera ku baguzi binyuze mu iduka rimwe ry'umutungo.",
    FR: "Une place de marché de confiance où les artisans indépendants atteignent les acheteurs via une seule boutique premium.",
  },
  "Suppliers": { RW: "Abacuruzi", FR: "Fournisseurs" },
  "Company": { RW: "Sosiyete", FR: "Entreprise" },
  "Contact": { RW: "Twandikire", FR: "Contact" },
  "Contact us": { RW: "Twandikire", FR: "Contactez-nous" },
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
  // account dashboard
  "Dashboard": { RW: "Ikibaho", FR: "Tableau de bord" },
  "Orders": { RW: "Amatumiza", FR: "Commandes" },
  "Addresses": { RW: "Aderesi", FR: "Adresses" },
  "Settings": { RW: "Igenamiterere", FR: "Paramètres" },
  "Welcome back": { RW: "Murakaza neza", FR: "Bon retour" },
  "Your account at a glance.": { RW: "Konti yawe muri rusange.", FR: "Votre compte en un coup d'œil." },
  "Total orders": { RW: "Amatumiza yose", FR: "Total des commandes" },
  "In escrow": { RW: "Muri escrow", FR: "En séquestre" },
  "Delivered": { RW: "Byatanzwe", FR: "Livré" },
  "Saved items": { RW: "Byabitswe", FR: "Articles sauvegardés" },
  "Recent orders": { RW: "Amatumiza aheruka", FR: "Commandes récentes" },
  "See all orders": { RW: "Reba amatumiza yose", FR: "Voir toutes les commandes" },
  "No orders yet": { RW: "Nta matumiza arahari", FR: "Aucune commande pour le moment" },
  "When you place an order, it will appear here.": { RW: "Iyo utumije, biza kugaragara hano.", FR: "Quand vous passerez une commande, elle apparaîtra ici." },
  "Browse the shop": { RW: "Reba iduka", FR: "Parcourir la boutique" },
  "Profile": { RW: "Umwirondoro", FR: "Profil" },
  "Full name": { RW: "Amazina yose", FR: "Nom complet" },
  "Phone": { RW: "Telefoni", FR: "Téléphone" },
  "Delivery address": { RW: "Aderesi y'itangwa", FR: "Adresse de livraison" },
  "Save changes": { RW: "Bika impinduka", FR: "Enregistrer" },
  "Saving…": { RW: "Birabikwa…", FR: "Enregistrement…" },
  "Saved": { RW: "Byabitswe", FR: "Enregistré" },
  "Add your name": { RW: "Andika izina ryawe", FR: "Ajouter votre nom" },
  // auth / reset
  "Forgot password?": { RW: "Wibagiwe ijambo ry'ibanga?", FR: "Mot de passe oublié ?" },
  "Reset your password": { RW: "Hindura ijambo ry'ibanga", FR: "Réinitialiser le mot de passe" },
  "Enter your email and we'll send you a link to reset it.": { RW: "Andika imeyili yawe maze tukohereze umuhora wo guhindura.", FR: "Entrez votre e-mail et nous vous enverrons un lien." },
  "Send reset link": { RW: "Ohereza umuhora", FR: "Envoyer le lien" },
  "Check your email for a reset link.": { RW: "Reba imeyili yawe ubone umuhora.", FR: "Consultez votre e-mail pour le lien." },
  "Choose a new password": { RW: "Hitamo ijambo rishya", FR: "Choisissez un nouveau mot de passe" },
  "Update password": { RW: "Hindura ijambo", FR: "Mettre à jour" },
  "Password updated. Redirecting…": { RW: "Ijambo ryahinduwe. Tugiye…", FR: "Mot de passe mis à jour…" },
  "Back to sign in": { RW: "Subira mu kwinjira", FR: "Retour à la connexion" },
  // contact
  "Get in touch": { RW: "Twandikire", FR: "Entrer en contact" },
  "Whether you'd like to sell with us or have a question about an order — drop us a line.": {
    RW: "Niba ushaka kugurisha hamwe natwe cyangwa ufite ikibazo ku itumiza — tuzandikire.",
    FR: "Que vous souhaitiez vendre avec nous ou ayez une question — écrivez-nous.",
  },
  "Your name": { RW: "Izina ryawe", FR: "Votre nom" },
  "WhatsApp / Phone": { RW: "WhatsApp / Telefoni", FR: "WhatsApp / Téléphone" },
  "Email": { RW: "Imeyili", FR: "E-mail" },
  "Message": { RW: "Ubutumwa", FR: "Message" },
  "Tell us about your products or your question…": { RW: "Tubwire ibicuruzwa byawe cyangwa ikibazo cyawe…", FR: "Parlez-nous de vos produits ou votre question…" },
  "Send message": { RW: "Ohereza", FR: "Envoyer" },
  "Sending…": { RW: "Birohereza…", FR: "Envoi…" },
  "Thanks! We'll get back to you within 24 hours.": { RW: "Murakoze! Tuzakusubiza mu masaha 24.", FR: "Merci ! Nous reviendrons vers vous sous 24 heures." },
  "Talk to us": { RW: "Tuvugishe", FR: "Parlez-nous" },
  // admin
  "Admin dashboard": { RW: "Ikibaho cy'umuyobozi", FR: "Tableau d'administration" },
  "Manage products, orders, suppliers and disputes.": { RW: "Cunga ibicuruzwa, amatumiza, abacuruzi n'ibirego.", FR: "Gérer produits, commandes, fournisseurs et litiges." },
  "Products": { RW: "Ibicuruzwa", FR: "Produits" },
  "Customers": { RW: "Abakiriya", FR: "Clients" },
  "Revenue": { RW: "Amafaranga", FR: "Revenu" },
  "Pending inquiries": { RW: "Ibibazo bitegereje", FR: "Demandes en attente" },
  "Update status": { RW: "Hindura uko bigeze", FR: "Mettre à jour le statut" },
  "Mark preparing": { RW: "Banditse: Birategurwa", FR: "Marquer en préparation" },
  "Mark shipping": { RW: "Banditse: Biratangwa", FR: "Marquer expédié" },
  "Mark delivered": { RW: "Banditse: Byatanzwe", FR: "Marquer livré" },
  "Release escrow": { RW: "Sohora escrow", FR: "Libérer le séquestre" },
  "Supplier inquiries": { RW: "Ibibazo by'abacuruzi", FR: "Demandes de fournisseurs" },
  "Add product": { RW: "Ongeraho igicuruzwa", FR: "Ajouter un produit" },
  "Edit": { RW: "Hindura", FR: "Modifier" },
  "Delete": { RW: "Siba", FR: "Supprimer" },
  "Cancel": { RW: "Hagarika", FR: "Annuler" },
  "Save": { RW: "Bika", FR: "Enregistrer" },
  "Name": { RW: "Izina", FR: "Nom" },
  "Category": { RW: "Icyiciro", FR: "Catégorie" },
  "Price": { RW: "Igiciro", FR: "Prix" },
  "Stock": { RW: "Ububiko", FR: "Stock" },
  "Image key (p1-p6)": { RW: "Urufunguzo rw'ishusho (p1-p6)", FR: "Clé d'image (p1-p6)" },
  "Description": { RW: "Ibisobanuro", FR: "Description" },
  "Open": { RW: "Bifunguye", FR: "Ouvert" },
  "Closed": { RW: "Bifunze", FR: "Fermé" },
  "Close inquiry": { RW: "Funga ikibazo", FR: "Fermer la demande" },
  "Status": { RW: "Uko bigeze", FR: "Statut" },
  "Total": { RW: "Igiteranyo", FR: "Total" },
  "Customer": { RW: "Umukiriya", FR: "Client" },
  "Date": { RW: "Itariki", FR: "Date" },
  // wishlist
  "Your wishlist": { RW: "Ibyo wifuza", FR: "Votre liste de favoris" },
  "Items you've saved for later.": { RW: "Ibyo wabitse kugira ngo wibukire nyuma.", FR: "Articles sauvegardés pour plus tard." },
  "No saved items yet.": { RW: "Nta byabitswe.", FR: "Aucun article sauvegardé." },
  // misc
  "Loading…": { RW: "Birapakira…", FR: "Chargement…" },
  "Buyer account": { RW: "Konti y'umuguzi", FR: "Compte acheteur" },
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
