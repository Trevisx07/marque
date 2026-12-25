"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, CloudUpload, FolderOpen, LogOut } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { DocLimitError } from "@/lib/cloud/docs";
import { signOut } from "@/lib/cloud/session";
import { useUser } from "@/lib/auth/use-user";
import { Button } from "@/components/ui/button";

type SaveState = "idle" | "busy" | "done" | "error" | "limit";

const LABEL: Record<SaveState, string> = {
  idle: "Save to account",
  busy: "Saving…",
  done: "Saved to account",
  error: "Not saved, try again",
  limit: "Document limit reached",
};

const iconButton =
  "flex h-9 w-9 cursor-pointer items-center justify-center rounded text-muted hover:bg-surface hover:text-foreground";

/** Save to account, plus My documents and Sign out once signed in. */
export function AuthButton({
  onRequestAuth,
  onSave,
}: {
  onRequestAuth: () => void;
  onSave: (user: User) => Promise<void>;
}) {
  const { user, loading } = useUser();
  const [state, setState] = useState<SaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (loading) return null;

  const save = async () => {
    if (!user) return onRequestAuth();
    setState("busy");
    try {
      await onSave(user);
      setState("done");
      timer.current = setTimeout(() => setState("idle"), 2500);
    } catch (err) {
      setState(err instanceof DocLimitError ? "limit" : "error");
    }
  };

  const Icon = state === "done" ? Check : CloudUpload;

  return (
    <>
      {state === "limit" ? (
        <Button size="sm" variant="secondary" href="/#pricing">
          {LABEL.limit}
        </Button>
      ) : (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => void save()}
          disabled={state === "busy"}
          aria-label={LABEL[state]}
          className={state === "error" ? "border-danger text-danger" : ""}
        >
          <Icon className="h-4 w-4" aria-hidden />
          <span className="hidden md:inline">{LABEL[state]}</span>
        </Button>
      )}
      {user && (
        <>
          <Link
            href="/documents"
            aria-label="My documents"
            title={`My documents (${user.email})`}
            className={iconButton}
          >
            <FolderOpen className="h-4 w-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => void signOut(user.id)}
            aria-label="Sign out"
            title="Sign out"
            className={`${iconButton} max-sm:hidden`}
          >
            <LogOut className="h-4 w-4" aria-hidden />
          </button>
        </>
      )}
    </>
  );
}
