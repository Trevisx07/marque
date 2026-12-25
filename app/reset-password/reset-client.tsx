"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authErrorMessage } from "@/components/auth/auth-form";
import { AuthPage } from "@/components/auth/auth-page";
import { FieldError, TextField } from "@/components/builder/form/field";
import { Button } from "@/components/ui/button";
import { useUser } from "@/lib/auth/use-user";
import { getSupabaseBrowser } from "@/lib/supabase/client";

/** Opened from the reset email, which signs the person in first. */
export function ResetClient() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      const { error } = await getSupabaseBrowser().auth.updateUser({
        password,
      });
      if (error) throw error;
      router.replace("/documents");
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  if (!loading && !user) {
    return (
      <AuthPage
        title="Ask for a new link"
        text="This reset link has expired or was opened in a different browser."
      >
        <Button href="/login" className="w-full">
          Go to sign in
        </Button>
      </AuthPage>
    );
  }

  return (
    <AuthPage
      title="Choose a new password"
      text="You'll stay signed in on this device."
    >
      <form onSubmit={submit} className="space-y-4">
        <TextField
          label="New password (at least 6 characters)"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
        <FieldError error={error} />
        <Button type="submit" disabled={busy || loading} className="w-full">
          {busy ? "One moment…" : "Save new password"}
        </Button>
      </form>
    </AuthPage>
  );
}
