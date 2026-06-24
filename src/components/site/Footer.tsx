import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Twitter, Youtube, Linkedin, Mail, Phone, MapPin } from "lucide-react";
import { useT } from "@/lib/i18n";

export function Footer() {
  const { t } = useT();
  const cols: { h: string; l: { label: string; to?: string; href?: string }[] }[] = [
    { h: t("Shop"), l: [
      { label: t("All products"), to: "/shop" },
      { label: t("Home"), to: "/shop" },
      { label: t("Kitchen"), to: "/shop" },
      { label: t("Bags"), to: "/shop" },
      { label: t("Pantry"), to: "/shop" },
    ] },
    { h: t("Suppliers"), l: [
      { label: t("Become a supplier"), to: "/supplier" },
      { label: t("How it works"), to: "/supplier" },
      { label: t("Payouts"), to: "/supplier" },
      { label: t("Trust score"), to: "/supplier" },
    ] },
    { h: t("Company"), l: [
      { label: t("About"), to: "/about" },
      { label: t("Buyer protection"), to: "/about" },
      { label: t("Track order"), to: "/track" },
      { label: t("FAQ"), to: "/faq" },
    ] },
  ];

  const socials = [
    { Icon: Instagram, href: "https://instagram.com/zedshop", label: "Instagram" },
    { Icon: Facebook, href: "https://facebook.com/zedshop", label: "Facebook" },
    { Icon: Twitter, href: "https://twitter.com/zedshop", label: "Twitter / X" },
    { Icon: Youtube, href: "https://youtube.com/@zedshop", label: "YouTube" },
    { Icon: Linkedin, href: "https://linkedin.com/company/zedshop", label: "LinkedIn" },
  ];

  return (
    <footer className="mt-24 border-t border-border bg-[var(--cream)]">
      <div className="container-page py-16 grid gap-10 md:grid-cols-5">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-lg font-semibold">z</div>
            <span className="font-display text-xl font-semibold">zedshop</span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground max-w-xs">
            {t("A trusted marketplace where independent makers reach buyers through one premium storefront.")}
          </p>

          <div className="mt-6 space-y-2.5 text-sm text-muted-foreground">
            <a href="tel:+250788123456" className="flex items-center gap-2.5 hover:text-foreground transition-colors">
              <Phone className="h-4 w-4 text-primary" /> +250 788 123 456
            </a>
            <a href="mailto:support@zedshop.app" className="flex items-center gap-2.5 hover:text-foreground transition-colors">
              <Mail className="h-4 w-4 text-primary" /> support@zedshop.app
            </a>
            <p className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-primary" /> Kigali, Rwanda
            </p>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">{t("Follow us")}</p>
            <div className="flex items-center gap-2">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-border bg-background text-muted-foreground hover:text-primary hover:border-primary hover:scale-105 transition-all"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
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
