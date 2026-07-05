import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Twitter, Youtube, Linkedin, Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

export function Footer() {
  const { t } = useT();
  const { data: settings } = useSettings();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const cols: { h: string; l: { label: string; to: string }[] }[] = [
    { h: t("Shop"), l: [
      { label: t("All products"), to: "/shop" },
      { label: t("How it works"), to: "/how-it-works" },
      { label: t("Track order"), to: "/track" },
      { label: t("Wishlist"), to: "/wishlist" },
    ] },
    { h: t("Help"), l: [
      { label: t("Contact us"), to: "/contact" },
      { label: t("FAQs"), to: "/faq" },
      { label: t("Shipping policy"), to: "/faq" },
      { label: t("Returns & refunds"), to: "/faq" },
    ] },
    { h: t("Company"), l: [
      { label: t("About us"), to: "/about" },
      { label: t("How it works"), to: "/how-it-works" },
      { label: t("Privacy policy"), to: "/faq" },
      { label: t("Terms & conditions"), to: "/faq" },
    ] },
  ];

  const socials = [
    { Icon: Instagram, href: settings?.social_instagram, label: "Instagram" },
    { Icon: Facebook, href: settings?.social_facebook, label: "Facebook" },
    { Icon: Twitter, href: settings?.social_twitter, label: "Twitter / X" },
    { Icon: Youtube, href: settings?.social_youtube, label: "YouTube" },
    { Icon: Linkedin, href: settings?.social_linkedin, label: "LinkedIn" },
  ].filter((s) => s.href);

  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 4000);
  }

  return (
    <footer className="mt-24 border-t border-border bg-[var(--cream)]">
      <div className="container-page py-16 grid gap-10 md:grid-cols-6">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-lg font-semibold">z</div>
            <span className="font-display text-xl font-semibold">ZedShop</span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground max-w-xs">
            {t("Shop with confidence. Verified products, secure payment, and buyer protection on every eligible order.")}
          </p>

          <div className="mt-6 space-y-2.5 text-sm text-muted-foreground">
            {settings?.contact_phone && (
              <a href={`tel:${settings.contact_phone.replace(/\s/g, "")}`} className="flex items-center gap-2.5 hover:text-foreground transition-colors">
                <Phone className="h-4 w-4 text-primary" /> {settings.contact_phone}
              </a>
            )}
            {settings?.contact_email && (
              <a href={`mailto:${settings.contact_email}`} className="flex items-center gap-2.5 hover:text-foreground transition-colors">
                <Mail className="h-4 w-4 text-primary" /> {settings.contact_email}
              </a>
            )}
            {settings?.contact_address && (
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-primary" /> {settings.contact_address}
              </p>
            )}
          </div>

          {socials.length > 0 && (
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
          )}
        </div>

        {cols.map((c) => (
          <div key={c.h}>
            <h4 className="font-display text-sm font-semibold mb-4">{c.h}</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {c.l.map((i) => (
                <li key={i.label}>
                  <Link to={i.to} className="hover:text-foreground transition-colors">{i.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="md:col-span-1">
          <h4 className="font-display text-sm font-semibold mb-2">{t("Newsletter")}</h4>
          <p className="text-sm text-muted-foreground mb-3">{t("Get updates on new arrivals and offers.")}</p>
          <form onSubmit={subscribe} className="flex rounded-lg overflow-hidden border border-border bg-background">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("Your email")}
              className="flex-1 min-w-0 bg-transparent px-3 py-2.5 text-sm outline-none"
            />
            <button type="submit" className="bg-accent text-accent-foreground px-3.5 text-sm font-semibold hover:bg-accent/90 transition-colors inline-flex items-center gap-1">
              {t("Subscribe")} <Send className="h-3.5 w-3.5" />
            </button>
          </form>
          {subscribed && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-primary"><CheckCircle2 className="h-3.5 w-3.5" /> {t("You're subscribed. Thank you!")}</p>
          )}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-page py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} ZedShop. All rights reserved.</p>
          <p>EN · Kinyarwanda · Français</p>
        </div>
      </div>
    </footer>
  );
}
