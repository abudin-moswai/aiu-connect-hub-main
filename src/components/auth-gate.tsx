import { useMemo, useState, type ReactNode } from "react";
import { Sparkles, Loader2, ArrowRight, ShieldCheck, LogIn } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

export function AuthGate({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session) return <AuthScreen />;
  return <>{children}</>;
}

function derivePassword(email: string, birthday: string) {
  // Deterministic password so the same student can re-enter with the same details.
  return `AIU!${email.trim().toLowerCase()}#${birthday}`;
}

function AuthScreen() {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [birthday, setBirthday] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [robotChecked, setRobotChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const captcha = useMemo(() => {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 1;
    return { a, b, answer: a + b };
  }, [mode]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "signup" && !fullName.trim()) return setError("Please enter your full name.");
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^\S+@([a-z0-9-]+\.)*aiu\.edu\.my$/i.test(trimmedEmail))
      return setError("Please use your official AIU email (e.g. yourname@aiu.edu.my or @student.aiu.edu.my).");
    if (!birthday) return setError("Please enter your birthday.");
    if (!robotChecked) return setError("Please confirm you're not a robot.");
    if (parseInt(captchaInput, 10) !== captcha.answer)
      return setError("Captcha answer is incorrect.");

    setBusy(true);
    const password = derivePassword(trimmedEmail, birthday);

    if (mode === "login") {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: trimmedEmail, password });
      setBusy(false);
      if (signInError) return setError("Couldn't sign in. Check your email and birthday, or sign up first.");
      return;
    }

    // Sign-up flow: try login first (returning student), otherwise sign up.
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: trimmedEmail, password });
    if (signInError) {
      const { error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: { full_name: fullName.trim(), birthday },
        },
      });
      if (signUpError) {
        setBusy(false);
        return setError(signUpError.message);
      }
      const { error: postSignInError } = await supabase.auth.signInWithPassword({ email: trimmedEmail, password });
      if (postSignInError) {
        setBusy(false);
        return setError(postSignInError.message);
      }
    }
    setBusy(false);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-gold/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />

      <div className="mx-auto grid min-h-screen max-w-7xl gap-12 px-5 py-10 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-16">
        <div className="hidden flex-col justify-between lg:flex">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-primary-foreground font-display text-xl font-bold">A</span>
            <div className="leading-tight">
              <p className="font-display text-lg font-semibold text-ink">AIU Connect</p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Albukhary Int'l</p>
            </div>
          </div>

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-soft">
              <Sparkles className="h-3.5 w-3.5 text-gold" /> Members-only campus community
            </span>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink text-balance lg:text-6xl">
              Sign in to enter <em className="italic text-gold">AIU Connect.</em>
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
              Discover student-led courses, campus events, announcements, and the creative marketplace — all in one place.
            </p>
          </div>

          <div className="text-xs text-muted-foreground">
            By continuing you agree to our community guidelines and university code of conduct.
          </div>
        </div>

        <div className="flex items-center">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-lift sm:p-9">
            <div className="flex items-center gap-2 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground font-display font-bold">A</span>
              <span className="font-display text-base font-semibold text-ink">AIU Connect</span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-semibold text-ink lg:mt-0">
              {mode === "login" ? "Welcome back" : "Enter AIU Connect"}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {mode === "login"
                ? "Sign in with your AIU email and birthday."
                : "Use your official AIU email. Returning students can sign in instead."}
            </p>

            <div className="mt-5 inline-flex rounded-full border border-border bg-muted/40 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => { setMode("signup"); setError(null); }}
                className={`rounded-full px-4 py-1.5 transition ${mode === "signup" ? "bg-card text-ink shadow-soft" : "text-muted-foreground"}`}
              >
                Sign up
              </button>
              <button
                type="button"
                onClick={() => { setMode("login"); setError(null); }}
                className={`rounded-full px-4 py-1.5 transition ${mode === "login" ? "bg-card text-ink shadow-soft" : "text-muted-foreground"}`}
              >
                Log in
              </button>
            </div>

            {error && (
              <div className="mt-5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                {error}
              </div>
            )}

            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === "signup" && (
                <Field label="Full name">
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aisha Rahman"
                    className="input"
                    autoComplete="name"
                  />
                </Field>
              )}
              <Field label="AIU email">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@aiu.edu.my"
                  className="input"
                  autoComplete="email"
                />
              </Field>
              <Field label="Birthday">
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="input"
                  max={new Date().toISOString().split("T")[0]}
                />
              </Field>

              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Robot check</p>
                <label className="mt-3 flex items-center gap-2.5 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={robotChecked}
                    onChange={(e) => setRobotChecked(e.target.checked)}
                    className="h-4 w-4 rounded border-border accent-primary"
                  />
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-gold" /> I'm not a robot
                  </span>
                </label>
                <div className="mt-3 flex items-center gap-3">
                  <span className="rounded-md bg-card px-2.5 py-1.5 font-mono text-sm text-ink shadow-soft">
                    Solve: {captcha.a} + {captcha.b} = ?
                  </span>
                  <input
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Answer"
                    inputMode="numeric"
                    className="input flex-1"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lift transition hover:opacity-90 disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                {mode === "login" ? "Log in" : "Create account & enter"}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
            </form>

            <style>{`
              .input {
                width: 100%;
                border-radius: 0.625rem;
                border: 1px solid hsl(var(--border));
                background: hsl(var(--background));
                padding: 0.625rem 0.875rem;
                font-size: 0.875rem;
                color: hsl(var(--foreground));
                outline: none;
                transition: border-color .15s, box-shadow .15s;
              }
              .input:focus { border-color: hsl(var(--ring)); box-shadow: 0 0 0 3px color-mix(in oklab, hsl(var(--ring)) 20%, transparent); }
            `}</style>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
