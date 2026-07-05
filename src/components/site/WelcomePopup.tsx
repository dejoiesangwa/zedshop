import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X, ShieldCheck, ArrowRight } from "lucide-react";

const KEY = "zedshop.welcome.v1";

export function WelcomePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(KEY)) return;
    const t = setTimeout(() => setOpen(true), 1500);
    return () => clearTimeout(t);
  }, []);

  function dismiss() {
    localStorage.setItem(KEY, "1");
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm w-[calc(100%-2rem)] sm:w-96 rounded-2xl border border-border bg-card shadow-[var(--shadow-glow)] p-5 animate-fade-up">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display text-lg font-semibold">Welcome to ZedShop</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Shop safely. Your payment is held until your order arrives and you're happy with it.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <Link
              to="/how-it-works"
              onClick={dismiss}
              className="inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-4 py-1.5 text-xs font-semibold hover:bg-[var(--primary-glow)] transition-colors"
            >
              How it works <ArrowRight className="h-3 w-3" />
            </Link>
            <button
              onClick={dismiss}
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Got it
            </button>
          </div>
        </div>
        <button
          onClick={dismiss}
          aria-label="Close"
          className="rounded-full p-1 text-muted-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
