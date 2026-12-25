"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthPage } from "@/components/auth/auth-page";
import { FieldError } from "@/components/builder/form/field";
import { safeNext } from "@/lib/auth/safe-next";
import { useUser } from "@/lib/auth/use-user";
import { cloudEnabled } from "@/lib/supabase/client";

export function LoginClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useUser();
  const next = safeNext(params.get("next"), "/documents");

  useEffect(() => {
    if (user) router.replace(next);
  }, [user, next, router]);

  return (
    <AuthPage
      title="Your documents"
      text={
        cloudEnabled
          ? "Sign in or create a free account to save documents online."
          : "Accounts aren't switched on yet. The builders work without one, and your draft saves in this browser."
      }
    >
      {params.get("error") && (
        <div className="mb-4">
          <FieldError error="That link has expired or was already used. Sign in or ask for a new one." />
        </div>
      )}
      {cloudEnabled && (
        <AuthForm redirectPath={next} onAuthed={() => router.replace(next)} />
      )}
    </AuthPage>
  );
}
