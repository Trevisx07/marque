import type { Metadata } from "next";
import { PageShell } from "@/components/site/page-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageShell>
      <div className="mx-auto max-w-[1320px] px-5 py-28 sm:px-8">
        <h1 className="type-title">This page doesn&apos;t exist</h1>
        <p className="mt-4 text-lg text-muted">
          The link may be old or mistyped.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/">Go to the home page</Button>
          <Button href="/templates" variant="secondary">
            Browse templates
          </Button>
        </div>
      </div>
    </PageShell>
  );
}
