import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader, SiteFooter } from "@/components/SiteShell";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — Sohanur Rahman" }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
        toast.success("Account created. You can now sign in.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back!");
        navigate({ to: "/admin" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Auth failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <section className="flex-1 flex items-center justify-center px-6 py-16">
        <form onSubmit={submit} className="w-full max-w-sm bg-surface border border-border p-8 animate-bounce-in space-y-4">
          <h1 className="text-italic-bold text-3xl">
            {mode === "signin" ? <>Welcome <span className="text-accent">back</span>.</> : <>Create <span className="text-accent">account</span>.</>}
          </h1>
          <p className="text-xs text-muted-foreground">Admin access for managing your portfolio.</p>

          <label className="block">
            <span className="block text-[0.67rem] uppercase tracking-[0.12em] text-muted-foreground font-bold mb-1.5">Email</span>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-background border border-border focus:border-accent outline-none px-4 py-2.5 text-sm rounded-sm" />
          </label>
          <label className="block">
            <span className="block text-[0.67rem] uppercase tracking-[0.12em] text-muted-foreground font-bold mb-1.5">Password</span>
            <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-border focus:border-accent outline-none px-4 py-2.5 text-sm rounded-sm" />
          </label>

          <button type="submit" disabled={loading} className="bouncy w-full bg-accent text-accent-foreground font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-sm disabled:opacity-50">
            {loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>

          <button type="button" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="text-xs text-muted-foreground hover:text-accent w-full text-center">
            {mode === "signin" ? "Need an account? Sign up" : "Have an account? Sign in"}
          </button>

          <p className="text-[0.65rem] text-muted-foreground text-center pt-2 border-t border-border">
            After signup, ask the site owner to grant you admin access in the database.
          </p>
          <Link to="/" className="block text-center text-xs text-muted-foreground hover:text-accent">← Back home</Link>
        </form>
      </section>
      <SiteFooter />
    </div>
  );
}
