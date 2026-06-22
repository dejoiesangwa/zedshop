import { Link } from "@tanstack/react-router";

export function Footer() {
  const cols: { h: string; l: { label: string; to?: string; href?: string }[] }[] = [
    { h: "Shop", l: [
      { label: "All products", to: "/shop" },
      { label: "Home", to: "/shop" },
      { label: "Kitchen", to: "/shop" },
      { label: "Bags", to: "/shop" },
      { label: "Pantry", to: "/shop" },
    ] },
    { h: "Suppliers", l: [
      { label: "Become a supplier", to: "/supplier" },
      { label: "How it works", to: "/supplier" },
      { label: "Payouts", to: "/supplier" },
      { label: "Trust score", to: "/supplier" },
    ] },
    { h: "Company", l: [
      { label: "About", to: "/about" },
      { label: "Buyer protection", to: "/about" },
      { label: "Track order", to: "/track" },
      { label: "Cart", to: "/cart" },
    ] },
  ];
  return (
    <footer className="mt-24 border-t border-border bg-[var(--cream)]">
      <div className="container-page py-16 grid gap-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-lg font-semibold">z</div>
            <span className="font-display text-xl font-semibold">zedshop</span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground max-w-xs">
            A trusted marketplace where independent makers reach buyers through one premium storefront.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.h}>
            <h4 className="font-display text-sm font-semibold mb-4">{c.h}</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {c.l.map((i) => (
                <li key={i.label}>
                  {i.to ? (
                    <Link to={i.to} className="hover:text-foreground transition-colors">{i.label}</Link>
                  ) : (
                    <a href={i.href} className="hover:text-foreground transition-colors">{i.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="container-page py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} zedshop. Mobile Money escrow, buyer protected.</p>
          <p>EN · Kinyarwanda · Français</p>
        </div>
      </div>
    </footer>
  );
}

