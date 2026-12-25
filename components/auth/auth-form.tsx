"use client";

import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { FieldError, TextField } from "@/components/builder/form/field";
import { Button } from "@/components/ui/button";

type Mode = "signup" | "signin" | "forgot";

const SUBMIT: Record<Mode, string> = {
  signup: "Create free account",
  signin: "Sign in",
  forgot: "Send reset link",
};

const callbackUrl = (next: string) =>
  `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

/** Say what went wrong in terms of what to do next. */
export function authErrorMessage(err: unknown): string {
  const message = err instanceof Error ? err.message : "";
  if (/fetch|network|timeout/i.test(message)) {
    return "Accounts can't be reached right now. Your draft is safe in this browser, so try again later.";
  }
  if (/invalid login/i.test(message)) {
    return "That email and password don't match. Check both, or reset your password.";
  }
  if (/already registered/i.test(message)) {
    return "This email already has an account. Sign in instead.";
  }
  return message || "That didn't work. Try again.";
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28a7.21 7.21 0 0 1 0-4.56V6.61H1.27a12 12 0 0 0 0 10.78l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.98 11.98 0 0 0 1.27 6.61l4.01 3.11C6.22 6.88 8.87 4.77 12 4.77Z"
      />
    </svg>
  );
}

/** Sign up, sign in and password reset, by email or Google. */
export function AuthForm({
  redirectPath,
  onAuthed,
}: {
  /** Where links sent by email should bring the person back to. */
  redirectPath: string;
  onAuthed: () => void;
}) {
  const [mode, setMode] = useState<Mode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);

  const switchTo = (next: Mode) => {
    setMode(next);
    setError(undefined);
  };

  const attempt = async (action: () => Promise<void>) => {
    setError(undefined);
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const google = () =>
    attempt(async () => {
      const { error } = await getSupabaseBrowser().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callbackUrl(redirectPath) },
      });
      if (error) throw error;
    });

  const submit = () =>
    attempt(async () => {
      const { auth } = getSupabaseBrowser();
      if (mode === "forgot") {
        const { error } = await auth.resetPasswordForEmail(email, {
          redirectTo: callbackUrl("/reset-password"),
        });
        if (error) throw error;
        setSent(true);
        return;
      }
      const { data, error } =
        mode === "signup"
          ? await auth.signUp({
              email,
              password,
              options: { emailRedirectTo: callbackUrl(redirectPath) },
            })
          : await auth.signInWithPassword({ email, password });
      if (error) throw error;
      // No session yet means the email address has to be confirmed first
      if (data.session) onAuthed();
      else setSent(true);
    });

  if (sent) {
    return (
      <div role="status" className="text-[15px] leading-relaxed">
        <p className="font-medium">Check your email</p>
        <p className="mt-1 text-muted">
          {mode === "forgot"
            ? `If ${email} has an account, a link to choose a new password is on its way.`
            : `We sent a link to ${email}. Open it in this browser to finish. Your draft stays here.`}
        </p>
      </div>
    );
  }

  return (
    <div>
      {mode !== "forgot" && (
        <>
          <Button
            variant="secondary"
            onClick={() => void google()}
            disabled={busy}
            className="w-full"
          >
            <GoogleIcon />
            Continue with Google
          </Button>
          <p className="my-4 text-center text-sm text-muted">
            or use your email
          </p>
        </>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="space-y-4"
      >
        <TextField
          label="Email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
        />
        {mode !== "forgot" && (
          <TextField
            label={
              mode === "signup"
                ? "Password (at least 6 characters)"
                : "Password"
            }
            type="password"
            required
            minLength={6}
            autoComplete={
              mode === "signup" ? "new-password" : "current-password"
            }
            value={password}
            onChange={setPassword}
          />
        )}
        <FieldError error={error} />
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "One moment…" : SUBMIT[mode]}
        </Button>
      </form>
      <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
        <button
          type="button"
          onClick={() => switchTo(mode === "signin" ? "signup" : "signin")}
          className="cursor-pointer text-[color:var(--accent,var(--color-accent))] underline underline-offset-4"
        >
          {mode === "signup"
            ? "I already have an account"
            : mode === "signin"
              ? "Create an account"
              : "Back to sign in"}
        </button>
        {mode === "signin" && (
          <button
            type="button"
            onClick={() => switchTo("forgot")}
            className="cursor-pointer text-muted underline underline-offset-4 hover:text-foreground"
          >
            Forgot password?
          </button>
        )}
      </div>
    </div>
  );
}
