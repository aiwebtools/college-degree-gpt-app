import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import logo from "@/assets/college-degree-gpt-logo.png";
import PageMeta from "@/components/PageMeta";

export default function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate("/chat", { replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) navigate("/chat", { replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/chat` },
        });
        if (error) throw error;
        toast.success("Account created! You can now sign in.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Auth failed");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/chat",
    });
    if (result.error) toast.error(result.error.message ?? "Google sign-in failed");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <PageMeta
        title="Sign In — College Degree GPT | Free College Education"
        description="Sign in to College Degree GPT to start your free, no-cost college education with an AI professor."
        path="/auth"
        noindex
      />
      <div className="w-full max-w-md space-y-6 bg-card border border-border rounded-2xl p-8 shadow-xl">
        <div className="flex flex-col items-center gap-3 text-center">
          <img
            src={logo}
            alt="College Degree GPT logo"
            width={1024}
            height={1024}
            className="h-28 w-28 object-contain drop-shadow-[0_0_25px_rgba(239,68,68,0.35)]"
          />
          <h1 className="text-2xl font-bold">College Degree GPT</h1>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            by <a href="https://aiwebtools.ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">aiwebtools.ai</a>
          </p>
          <p className="text-sm text-muted-foreground">
            Sign in for free self-learning and self-empowerment
          </p>
        </div>

        <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm leading-relaxed">
          <p className="font-semibold">Non-accredited self-study — not a degree program.</p>
          <p className="mt-1 text-muted-foreground">Your account saves your learning, not college enrollment. AI lessons and degree simulations award no official degrees, college credits, or professional qualifications.</p>
        </div>

        <Button onClick={google} variant="outline" className="w-full" type="button">
          Continue with Google
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">or</span>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="w-full text-sm text-muted-foreground hover:text-foreground"
        >
          {mode === "signin" ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
