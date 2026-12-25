"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { A4_WIDTH, paginate } from "@/lib/doc/paginate";
import { DocumentContext } from "@/templates/shared/document";
import { loadDraft } from "@/lib/doc/drafts";
import { Button } from "@/components/ui/button";
import { ACCENT_VARS } from "./accent";
import type { BuilderConfig, DocumentShape } from "./types";

/** The document alone at full size. Opens the print dialog when ready. */
export function DocumentPrint<TData extends DocumentShape>({
  config,
}: {
  config: BuilderConfig<TData>;
}) {
  const { kind, useStore, getTemplate } = config;
  const data = useStore((s) => s.data);
  const title = useStore((s) => s.docTitle).trim() || `Untitled ${kind}`;
  const [ready, setReady] = useState(false);
  const [pages, setPages] = useState(1);
  const sheetRef = useRef<HTMLDivElement>(null);
  const printed = useRef(false);
  const { component: Template } = getTemplate(data.meta.templateId);

  useEffect(() => {
    void loadDraft(kind).then(() => setReady(true));
  }, [kind]);

  useEffect(() => {
    if (!ready || printed.current) return;
    const timer = setTimeout(async () => {
      await document.fonts.ready;
      const sheet = sheetRef.current;
      if (!sheet || printed.current) return;
      await Promise.all(
        Array.from(sheet.querySelectorAll("img"), (img) =>
          img.decode().catch(() => undefined)
        )
      );
      setPages(paginate(sheet).pages);
      printed.current = true;
      // Browsers use the page title as the PDF file name
      document.title = title;
      requestAnimationFrame(() => setTimeout(() => window.print(), 50));
    }, 300);
    return () => clearTimeout(timer);
  }, [ready, title]);

  return (
    <div
      style={ACCENT_VARS[kind]}
      className="min-h-dvh bg-surface-2 print:min-h-0 print:bg-white"
    >
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-background px-4 py-3 print:hidden">
        <Link
          href={`/build/${kind}`}
          className="flex items-center gap-2 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to editor
        </Link>
        <p className="hidden text-sm text-muted md:block">
          In the print window, choose &ldquo;Save as PDF&rdquo; as the
          destination.
        </p>
        <Button size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden />
          Save as PDF
        </Button>
      </header>
      <div className="overflow-x-auto py-8 print:overflow-visible print:py-0">
        <div
          ref={sheetRef}
          className="print-doc sheet mx-auto print:mx-0 print:shadow-none"
          style={{ width: A4_WIDTH }}
        >
          <DocumentContext.Provider value={{ pages, links: true }}>
            {ready && <Template data={data} />}
          </DocumentContext.Provider>
        </div>
      </div>
    </div>
  );
}
