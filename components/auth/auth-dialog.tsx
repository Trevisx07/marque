"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { DocKind } from "@/lib/doc/kinds";
import { AuthForm } from "./auth-form";

/** Why the dialog opened. */
export type AuthIntent = "download" | "save";

const COPY: Record<AuthIntent, { title: string; text: string }> = {
  download: {
    title: "Save a copy before you download?",
    text: "With a free account you can open and edit this document later, on any device.",
  },
  save: {
    title: "Save to your account",
    text: "A free account keeps your documents online, so you can open them on any device.",
  },
};

/** Sign-in prompt. The native dialog handles focus and the Escape key. */
export function AuthDialog({
  intent,
  kind,
  onClose,
  onAuthed,
  onSkip,
}: {
  /** Null keeps it closed. */
  intent: AuthIntent | null;
  kind: DocKind;
  onClose: () => void;
  onAuthed: () => void;
  onSkip: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (intent) ref.current?.showModal();
    else ref.current?.close();
  }, [intent]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="auth-title"
      onClose={() => intent && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(420px,calc(100vw-2rem))] rounded-lg p-0 shadow-2xl backdrop:bg-foreground/50"
    >
      {intent && (
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h2
              id="auth-title"
              className="font-display text-2xl font-semibold leading-tight"
            >
              {COPY[intent].title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 -mt-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded text-muted hover:bg-surface hover:text-foreground"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <p className="mb-6 mt-2 text-[15px] leading-relaxed text-muted">
            {COPY[intent].text}
          </p>
          {intent === "download" && (
            <button
              type="button"
              onClick={onSkip}
              className="mb-6 h-11 w-full cursor-pointer rounded-md border border-[#b9c0cf] text-[15px] font-medium hover:border-foreground"
            >
              Download without an account
            </button>
          )}
          <AuthForm redirectPath={`/build/${kind}`} onAuthed={onAuthed} />
        </div>
      )}
    </dialog>
  );
}
