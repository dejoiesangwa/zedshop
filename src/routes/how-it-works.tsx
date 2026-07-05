import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ShoppingBag, ShieldCheck, Truck, CheckCircle2, ArrowRight, HelpCircle } from "lucide-react";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How ZedShop works · Shop safely in 3 simple steps" },
      { name: "description", content: "Learn how ordering, payment, and delivery work on ZedShop. Your payment is protected until your order arrives." },
      { property: "og:title", content: "How ZedShop works" },
      { property: "og:description", content: "Order, pay safely, and receive your items — with buyer protection every step of the way." },
    ],
  }),
  component: HowItWorks,
});

const STEPS = [
  {
    n: 1,
    icon: ShoppingBag,
    title: "Place your order",
    body: "Browse products, choose the size or color you want, and add them to your cart. When you're ready, go to checkout, enter your delivery address, and review your order before confirming.",
    bullets: [
      "Verified products from trusted sellers",
      "Clear prices — no hidden fees",
      "Change your cart anytime before checkout",
    ],
  },
  {
    n: 2,
    icon: ShieldCheck,
    title: "Pay securely",
    body: "Pay with Mobile Money (MTN or Airtel) or with a Visa or Mastercard. Your payment is protected: we keep it safe until your order is delivered and you confirm everything is as expected.",
    bullets: [
      "Mobile Money and card supported",
      "Payment is held until you receive your order",
      "If something goes wrong, you can report a problem before payment is released",
    ],
  },
  {
    n: 3,
    icon: Truck,
    title: "Receive your order",
    body: "Track your delivery in real time from your account. When your order arrives, check that everything is correct. If you're happy, confirm delivery and we release the payment to the seller.",
    bullets: [
      "Live delivery tracking",
      "Inspect your order before confirming",
      "Get help fast if anything is wrong",
    ],
  },
];

function HowItWorks() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="container-page pt-16 pb-8 max-w-3xl">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold">Shop with confidence</p>
        <h1 className="mt-2 font-display text-5xl sm:text-6xl font-semibold leading-tight">How ZedShop works</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Buying online should feel safe. Here's exactly what happens from the moment you place your order to the moment you receive it.
        </p>
      </section>

      <section className="container-page pb-16 space-y-8">
        {STEPS.map((s) => (
          <article key={s.n} className="rounded-3xl border border-border bg-card p-8 sm:p-10 grid sm:grid-cols-[auto_1fr] gap-6 items-start shadow-[var(--shadow-soft)]">
            <div className="flex sm:flex-col items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <s.icon className="h-7 w-7" />
              </div>
              <span className="font-display text-4xl font-semibold text-muted-foreground">0{s.n}</span>
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold">{s.title}</h2>
              <p className="mt-3 text-muted-foreground leading-relaxed">{s.body}</p>
              <ul className="mt-4 space-y-2">
                {s.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      <section className="container-page pb-20">
        <div className="rounded-3xl bg-[var(--gradient-hero)] on-hero p-8 sm:p-12 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold">Ready to start shopping?</h2>
          <p className="mt-3 muted max-w-xl mx-auto">Thousands of products from trusted sellers. Buyer protection on every eligible order.</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-white text-foreground px-6 py-3 text-sm font-semibold hover:opacity-90">
              Start shopping <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/faq" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 backdrop-blur px-6 py-3 text-sm font-semibold hover:bg-white/20">
              <HelpCircle className="h-4 w-4" /> Read FAQ
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
