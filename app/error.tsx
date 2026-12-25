"use client";

import { Button } from "@/components/ui/button";
import { mailto } from "@/lib/site";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-6">
      <h1 className="type-title">This page stopped working</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">
        Your draft is still saved in this browser. Try again, and if it keeps
        happening, email me what you were doing.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button href={mailto("Problem with Marque")} variant="secondary">
          Email me
        </Button>
      </div>
    </main>
  );
}
