import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { mergeFromRemoteOnLogin } from "@/lib/cart";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in · zedshop" },
      { name: "description", content: "Sign in or create your buyer account to checkout, track orders, and save favourites." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/account" });
    });
  }, [navigate]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "");
    const password = String(f.get("password") ?? "");
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/account`,
            data: {
              full_name: String(f.get("full_name") ?? ""),
              phone: String(f.get("phone") ?? ""),
              address: String(f.get("address") ?? ""),
            },
          },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      await mergeFromRemoteOnLogin();
      navigate({ to: "/account" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    setErr(null);
    setLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/account" });
    if (result.error) {
      setErr(result.error.message);
      setLoading(false);
      return;
    }
    if (result.redirected) return;
    await mergeFromRemoteOnLogin();
    navigate({ to: "/account" });
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="container-page py-16 grid lg:grid-cols-2 gap-12 items-center">
        <div className="max-w-md">
          <p className="text-xs uppercase tracking-wider text-primary font-semibold">Buyer account</p>
          <h1 className="mt-2 font-display text-5xl font-semibold leading-tight">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {mode === "signup"
              ? "Save delivery details, sync your cart across devices, and track every order in one place."
              : "Sign in to access your cart, wishlist, and live order tracking."}
          </p>
          <div className="mt-8 space-y-3 text-sm text-muted-foreground">
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Buyer protection on every order</p>
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Mobile Money escrow, refunded if not delivered</p>
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Your details are encrypted and yours alone</p>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-soft)]">
          <div className="flex rounded-full bg-muted p-1 text-sm font-medium">
            <button
              onClick={() => setMode("signin")}
              className={`flex-1 rounded-full py-2 transition-colors ${mode === "signin" ? "bg-background shadow-sm" : "text-muted-foreground"}`}
            >Sign in</button>
            <button
              onClick={() => setMode("signup")}
              className={`flex-1 rounded-full py-2 transition-colors ${mode === "signup" ? "bg-background shadow-sm" : "text-muted-foreground"}`}
            >Sign up</button>
          </div>

          <button
            type="button"
            onClick={google}
            disabled={loading}
            className="mt-6 w-full rounded-full border border-border bg-background py-3 text-sm font-medium hover:bg-muted transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <GoogleIcon /> Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> or with email <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="grid gap-3">
            {mode === "signup" && (
              <>
                <Input label="Full name" name="full_name" required />
                <Input label="Phone" name="phone" type="tel" required />
                <Input label="Delivery address" name="address" required />
              </>
            )}
            <Input label="Email" name="email" type="email" required />
            <Input label="Password" name="password" type="password" minLength={6} required />
            {mode === "signin" && (
              <div className="flex justify-end -mt-1">
                <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
              </div>
            )}
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>
                {mode === "signup" ? "Create account" : "Sign in"} <ArrowRight className="h-4 w-4" />
              </>}
            </button>
          </form>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            By continuing you agree to our <Link to="/about" className="underline">terms</Link>.
          </p>

        </div>
      </section>
      <Footer />
    </div>
  );
}

function Input({ label, name, type = "text", required, minLength }: { label: string; name: string; type?: string; required?: boolean; minLength?: number }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}{required && " *"}</span>
      <input
        name={name}
        type={type}
        required={required}
        minLength={minLength}
        className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
      />
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1S8.7 5.9 12 5.9c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.6 6.7 2.6 12S6.8 21.5 12 21.5c6.9 0 9.4-4.8 9.4-7.3 0-.5 0-.9-.1-1.3H12z" />
    </svg>
  );
}
