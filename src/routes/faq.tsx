import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ChevronDown, ShoppingBag, Store, Truck, ShieldCheck, User as UserIcon, LifeBuoy } from "lucide-react";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ · zedshop" },
      { name: "description", content: "Answers about buying, selling, escrow payments, delivery, and disputes on zedshop." },
      { property: "og:title", content: "zedshop FAQ — buyer & supplier answers" },
      { property: "og:description", content: "Everything you need to know about escrow, delivery, refunds, suppliers and support." },
    ],
  }),
  component: FaqPage,
});

type QA = { q: string; a: string | string[] };
type Section = { id: string; title: string; icon: React.ComponentType<{ className?: string }>; items: QA[] };

const SECTIONS: Section[] = [
  {
    id: "general",
    title: "General",
    icon: ShieldCheck,
    items: [
      { q: "What is ZedShop?", a: "ZedShop is a trusted e-commerce platform that connects buyers with verified suppliers. Unlike traditional marketplaces, ZedShop manages product listings, verifies suppliers, and securely holds payments until orders are successfully delivered." },
      { q: "How is ZedShop different from other online marketplaces?", a: ["ZedShop acts as a trusted intermediary between buyers and suppliers.", "Verified suppliers", "Secure escrow payments", "Product quality control", "Delivery tracking", "Buyer protection", "Dispute resolution support"] },
      { q: "Is ZedShop safe to use?", a: "Yes. ZedShop uses an escrow payment system, meaning your money is held securely until your order is delivered and confirmed." },
      { q: "Do I buy directly from suppliers?", a: "No. You purchase products through ZedShop. We coordinate with suppliers and manage the transaction process to provide a safer shopping experience." },
    ],
  },
  {
    id: "buyer",
    title: "Buyer",
    icon: ShoppingBag,
    items: [
      { q: "How do I place an order?", a: ["Browse products.", "Add products to your cart.", "Proceed to checkout.", "Pay using Mobile Money or Airtel Money.", "Track your order from your dashboard."] },
      { q: "What payment methods are supported?", a: ["Currently, ZedShop supports:", "Mobile Money", "Airtel Money", "Additional payment methods may be added in the future."] },
      { q: "When is my payment released to the supplier?", a: ["Your payment remains securely held by ZedShop until:", "The product is delivered.", "Delivery is confirmed.", "Only then is the supplier paid."] },
      { q: "Can I cancel my order?", a: "Yes, if the order has not yet been shipped. Once shipping has started, cancellation may not be possible." },
      { q: "How do I track my order?", a: "You can track your order through your account dashboard under the \"My Orders\" section." },
      { q: "What happens if I receive a damaged product?", a: ["You can:", "Open a dispute", "Upload photos", "Request a refund or replacement", "Our support team will investigate and assist."] },
      { q: "What if I receive the wrong item?", a: "You can immediately report the issue through the dispute center and submit evidence." },
      { q: "Can I return a product?", a: "Yes, eligible products may be returned according to our return policy. Return eligibility may vary depending on product type and condition." },
      { q: "How long do refunds take?", a: "Refund times depend on the payment provider and dispute review process. You can track refund status from your account." },
    ],
  },
  {
    id: "supplier",
    title: "Supplier",
    icon: Store,
    items: [
      { q: "How do I become a supplier on ZedShop?", a: "Create a supplier account and submit the required verification information. Our team will review your application before approval." },
      { q: "What information is required to become a supplier?", a: ["Typically:", "Full name", "Phone number", "Email", "National ID", "Business information", "Physical address", "GPS location", "Product category information"] },
      { q: "Can I upload products myself?", a: "No. ZedShop manages product listings on behalf of suppliers to ensure quality and consistency." },
      { q: "Why doesn't ZedShop allow suppliers to upload products directly?", a: ["This helps maintain:", "Product quality", "Accurate information", "Better customer trust", "Consistent marketplace standards"] },
      { q: "How will I know when a product is sold?", a: ["You will receive:", "Dashboard notification", "SMS notification (if enabled)", "Email notification (if enabled)"] },
      { q: "When do I receive payment?", a: ["After:", "Product delivery.", "Buyer confirmation.", "Escrow release.", "The payment is then transferred to your supplier wallet."] },
      { q: "What if the buyer never confirms delivery?", a: "If the buyer does not respond within the allowed confirmation period, ZedShop may automatically release payment after verification." },
      { q: "How do I withdraw my earnings?", a: "You can submit a withdrawal request from your supplier dashboard wallet." },
      { q: "Are there any commission fees?", a: "Yes. ZedShop earns a commission on successful sales. Commission rates vary by product category and supplier agreements." },
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    icon: Truck,
    items: [
      { q: "How long does delivery take?", a: ["Delivery times vary depending on:", "Supplier location", "Delivery destination", "Courier availability", "Estimated delivery times are displayed during checkout."] },
      { q: "Can I change my delivery address after ordering?", a: "You may update your delivery address before the order enters shipment processing." },
      { q: "What happens if my package is delayed?", a: "You will receive status updates and can contact support if delays exceed the estimated delivery period." },
    ],
  },
  {
    id: "security",
    title: "Security",
    icon: ShieldCheck,
    items: [
      { q: "Is my personal information secure?", a: "Yes. ZedShop uses modern security practices to protect personal information and account data." },
      { q: "Does ZedShop store my payment details?", a: "Sensitive payment information is processed securely through approved payment providers." },
      { q: "How does escrow protection work?", a: ["Escrow protection means:", "Buyer pays.", "Funds are held securely.", "Product is delivered.", "Buyer confirms delivery.", "Supplier receives payment.", "This protects both buyers and suppliers."] },
      { q: "What happens if there is a dispute?", a: "ZedShop reviews the case, examines evidence from both parties, and makes a fair resolution based on platform policies." },
    ],
  },
  {
    id: "account",
    title: "Account",
    icon: UserIcon,
    items: [
      { q: "Do I need an account to shop?", a: "You can browse products without an account, but an account is required to place orders and track purchases." },
      { q: "How do I reset my password?", a: "Use the \"Forgot Password\" option on the login page and follow the instructions." },
      { q: "Can I change my phone number or email address?", a: "Yes. You can update your account information from your profile settings." },
    ],
  },
  {
    id: "support",
    title: "Support",
    icon: LifeBuoy,
    items: [
      { q: "How can I contact ZedShop support?", a: ["You can contact support through:", "Live chat", "Support email", "Support phone number", "Contact form"] },
      { q: "What are your support hours?", a: "Support availability is listed on the Contact Us page and may vary by region." },
      { q: "How do I report suspicious activity?", a: "Immediately contact ZedShop support through the Help Center or Contact Us page. Our team will investigate and take appropriate action." },
    ],
  },
];

function Answer({ a }: { a: string | string[] }) {
  if (typeof a === "string") return <p className="text-sm leading-relaxed text-muted-foreground">{a}</p>;
  const [intro, ...rest] = a;
  return (
    <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
      <p>{intro}</p>
      <ul className="list-disc pl-5 space-y-1">
        {rest.map((line) => <li key={line}>{line}</li>)}
      </ul>
    </div>
  );
}

function FaqPage() {
  const { t } = useT();
  const [openKey, setOpenKey] = useState<string | null>("general-0");
  const [active, setActive] = useState<string>("general");

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="container-page pt-16 pb-10">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">{t("FAQ")}</p>
        <h1 className="mt-2 font-display text-5xl sm:text-6xl font-semibold leading-tight max-w-3xl">{t("Frequently asked questions")}</h1>
        <p className="mt-4 text-muted-foreground max-w-2xl">{t("Everything you need to know about buying, selling, escrow and delivery on zedshop.")}</p>
      </section>

      <section className="container-page pb-20 grid lg:grid-cols-[240px_1fr] gap-10">
        <aside className="lg:sticky lg:top-24 self-start">
          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              const on = active === s.id;
              return (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={() => setActive(s.id)}
                  className={`inline-flex items-center gap-2.5 rounded-full lg:rounded-xl px-4 py-2.5 text-sm font-medium shrink-0 transition-colors ${on ? "bg-foreground text-background" : "bg-muted/60 text-muted-foreground hover:bg-muted"}`}
                >
                  <Icon className="h-4 w-4" /> {s.title}
                </a>
              );
            })}
          </div>
        </aside>

        <div className="space-y-12">
          {SECTIONS.map((s) => (
            <div key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-display text-3xl font-semibold mb-4 flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><s.icon className="h-4 w-4" /></span>
                {s.title}
              </h2>
              <div className="rounded-2xl border border-border bg-card divide-y divide-border overflow-hidden">
                {s.items.map((item, i) => {
                  const key = `${s.id}-${i}`;
                  const open = openKey === key;
                  return (
                    <div key={key}>
                      <button
                        onClick={() => setOpenKey(open ? null : key)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-muted/40 transition-colors"
                      >
                        <span className="font-medium">{item.q}</span>
                        <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
                      </button>
                      {open && <div className="px-5 pb-5"><Answer a={item.a} /></div>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="rounded-2xl bg-[var(--gradient-hero)] text-primary-foreground p-8">
            <h3 className="font-display text-2xl font-semibold">Still have a question?</h3>
            <p className="mt-2 text-primary-foreground/80 text-sm">Reach our support team — we usually reply within a few hours.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="mailto:support@zedshop.app" className="rounded-full bg-accent text-accent-foreground px-5 py-2.5 text-sm font-medium hover:opacity-90">Email support</a>
              <a href="tel:+250788123456" className="rounded-full border border-primary-foreground/30 px-5 py-2.5 text-sm font-medium hover:bg-primary-foreground/10">Call +250 788 123 456</a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
