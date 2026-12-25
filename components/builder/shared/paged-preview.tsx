"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  A4_HEIGHT,
  A4_WIDTH,
  applyPads,
  paginate,
  type Pagination,
} from "@/lib/doc/paginate";
import { useMeasure } from "@/lib/doc/use-measure";
import { DocumentContext } from "@/templates/shared/document";
import { cn } from "@/lib/utils";

const PAGE_GAP = 28;

const ZOOMS = [
  { mode: "page", label: "Fit page" },
  { mode: "width", label: "Fit width" },
  { mode: "actual", label: "100%" },
] as const;

type Zoom = (typeof ZOOMS)[number]["mode"];

const samePages = (a: Pagination, b: Pagination) =>
  a.pages === b.pages &&
  a.pads.length === b.pads.length &&
  a.pads.every((pad, i) => pad === b.pads[i]);

/**
 * The document as real A4 sheets. One hidden copy at full size is measured
 * and broken into pages, then each sheet shows its own window of it.
 */
export function PagedPreview({
  notice,
  children,
}: {
  notice?: React.ReactNode;
  /** The document. Must be stable between renders when nothing changed. */
  children: React.ReactNode;
}) {
  const [zoom, setZoom] = useState<Zoom>("page");
  const [layout, setLayout] = useState<Pagination>({ pages: 1, pads: [] });
  const { ref: viewportRef, width, height } = useMeasure<HTMLDivElement>();
  const measureRef = useRef<HTMLDivElement>(null);
  const sheetsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!measureRef.current) return;
    const next = paginate(measureRef.current);
    setLayout((current) => (samePages(current, next) ? current : next));
  }, [children]);

  // Fonts and photos arrive late and change the height
  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const next = paginate(el);
      setLayout((current) => (samePages(current, next) ? current : next));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    sheetsRef.current
      ?.querySelectorAll<HTMLElement>("[data-sheet]")
      .forEach((sheet) => applyPads(sheet, layout.pads));
  });

  const gutter = width < 640 ? 24 : 64;
  const byWidth = Math.max(0.2, (width - gutter) / A4_WIDTH);
  const byHeight = Math.max(0.2, (height - gutter) / A4_HEIGHT);
  const scale =
    zoom === "actual"
      ? 1
      : zoom === "width" || width < 640
        ? Math.min(byWidth, 1.6)
        : Math.min(byWidth, byHeight);
  const stack = layout.pages * A4_HEIGHT + (layout.pages - 1) * PAGE_GAP;

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface-2">
      <div className="flex h-11 shrink-0 items-center justify-between gap-4 border-b border-border-subtle bg-background px-4 text-[13px] text-muted">
        <span aria-live="polite">
          {layout.pages} {layout.pages === 1 ? "page" : "pages"}, A4
        </span>
        <div
          role="group"
          aria-label="Zoom"
          className="hidden items-center gap-1 sm:flex"
        >
          {ZOOMS.map(({ mode, label }) => (
            <button
              key={mode}
              type="button"
              onClick={() => setZoom(mode)}
              aria-pressed={zoom === mode}
              className={cn(
                "cursor-pointer rounded px-2 py-1",
                zoom === mode
                  ? "bg-surface-2 font-medium text-foreground"
                  : "hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {notice}

      <div ref={viewportRef} className="relative min-h-0 flex-1 overflow-auto">
        <div className="flex min-h-full min-w-fit justify-center p-3 sm:p-8">
          <div
            style={{
              width: A4_WIDTH * scale,
              height: stack * scale,
              visibility: width ? undefined : "hidden",
            }}
          >
            <div
              ref={sheetsRef}
              className="origin-top-left"
              style={{ width: A4_WIDTH, transform: `scale(${scale})` }}
            >
              <DocumentContext.Provider
                value={{ pages: layout.pages, links: true }}
              >
                {Array.from({ length: layout.pages }, (_, page) => (
                  <div
                    key={page}
                    data-sheet=""
                    role="group"
                    aria-label={`Page ${page + 1}`}
                    className="sheet overflow-hidden"
                    style={{
                      width: A4_WIDTH,
                      height: A4_HEIGHT,
                      marginTop: page ? PAGE_GAP : 0,
                    }}
                  >
                    <div
                      style={{
                        transform: `translateY(${-page * A4_HEIGHT}px)`,
                      }}
                    >
                      {children}
                    </div>
                  </div>
                ))}
              </DocumentContext.Provider>
            </div>
          </div>
        </div>
      </div>

      {/* Full-size copy used only for measuring */}
      <div
        aria-hidden
        inert
        className="pointer-events-none fixed left-0 top-0 h-0 w-0 overflow-hidden opacity-0"
      >
        <div ref={measureRef} style={{ width: A4_WIDTH }}>
          {children}
        </div>
      </div>
    </div>
  );
}
