import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldCheck, ArrowRight, Loader2, UserPlus, Tag, Sparkles, ArrowLeft } from "lucide-react";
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
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Welcome panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden text-white p-12" style={{ background: "var(--gradient-hero)" }}>
        <svg className="absolute -top-10 -right-10 h-[420px] w-[420px] opacity-30" viewBox="0 0 400 400" fill="none" aria-hidden>
          {Array.from({ length: 18 }).map((_, i) => (
            <ellipse key={i} cx="200" cy="200" rx={60 + i * 12} ry={140 + i * 4} stroke="white" strokeWidth="0.6" transform={`rotate(${i * 6} 200 200)`} />
          ))}
        </svg>
        <svg className="absolute -bottom-10 -left-10 h-[300px] w-[300px] opacity-25" viewBox="0 0 400 400" fill="none" aria-hidden>
          {Array.from({ length: 14 }).map((_, i) => (
            <ellipse key={i} cx="200" cy="200" rx={40 + i * 14} ry={120 + i * 6} stroke="white" strokeWidth="0.6" transform={`rotate(${-i * 8} 200 200)`} />
          ))}
        </svg>

        <Link to="/" className="relative inline-flex items-center gap-2 text-sm font-medium opacity-90 hover:opacity-100 w-fit">
          <ArrowLeft className="h-4 w-4" /> Back to zedshop
        </Link>

        <div className="relative">
          <h2 className="font-display text-5xl font-semibold leading-tight">
            {mode === "signup" ? "Welcome, Buyer" : "Welcome back"}
          </h2>
          <ul className="mt-8 space-y-4 text-base">
            <li className="flex items-center gap-3"><UserPlus className="h-5 w-5" /> Join zedshop as a verified buyer</li>
            <li className="flex items-center gap-3"><Tag className="h-5 w-5" /> Shop from trusted, vetted suppliers</li>
            <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5" /> Escrow-protected Mobile Money payments</li>
            <li className="flex items-center gap-3"><Sparkles className="h-5 w-5" /> Track every order, door to door</li>
          </ul>
        </div>

        <p className="relative text-xs opacity-75">© {new Date().getFullYear()} zedshop · Kigali, Rwanda</p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col justify-center px-6 sm:px-12 py-12 lg:py-16">
        <Link to="/" className="lg:hidden inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground mb-6 w-fit">
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Link>
        <div className="mx-auto w-full max-w-md">
          <div className="text-center">
            <h1 className="font-display text-3xl font-semibold">{mode === "signup" ? "Create Account" : "Sign In"}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {mode === "signup" ? (
                <>Already have an account? Go to{" "}
                  <button onClick={() => setMode("signin")} className="text-primary font-medium hover:underline">Login</button>
                </>
              ) : (
                <>New to zedshop?{" "}
                  <button onClick={() => setMode("signup")} className="text-primary font-medium hover:underline">Create an account</button>
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={google}
            disabled={loading}
            className="mt-8 w-full rounded-lg border border-border bg-background py-2.5 text-sm font-medium hover:bg-muted transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <GoogleIcon /> Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> or with email <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4">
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
              <div className="flex justify-end -mt-2">
                <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
              </div>
            )}
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground py-3 text-sm font-medium hover:bg-[var(--primary-glow)] transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>
                {mode === "signup" ? "Create my account" : "Sign in"} <ArrowRight className="h-4 w-4" />
              </>}
            </button>
          </form>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            By continuing you agree to our <Link to="/about" className="underline">terms</Link>.
          </p>
        </div>
      </main>
    </div>
  );
}

function Input({ label, name, type = "text", required, minLength }: { label: string; name: string; type?: string; required?: boolean; minLength?: number }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-foreground">{label}{required && <span className="text-destructive"> *</span>}</span>
      <input
        name={name}
        type={type}
        required={required}
        minLength={minLength}
        className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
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
