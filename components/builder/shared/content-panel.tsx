"use client";

import { useEffect, useRef, useState } from "react";
import { startNewDocument } from "@/lib/cloud/session";
import { useUser } from "@/lib/auth/use-user";
import { cn } from "@/lib/utils";
import type { BuilderConfig, DocumentShape } from "./types";

/** The form: section shortcuts on top, then every section in one scroll. */
export function ContentPanel<TData extends DocumentShape>({
  config,
}: {
  config: BuilderConfig<TData>;
}) {
  const { kind, sections, useStore, hasContent } = config;
  const loadExample = useStore((s) => s.loadExample);
  const filled = useStore((s) => hasContent(s.data));
  const { user } = useUser();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(sections[0].id);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const top = el.getBoundingClientRect().top;
      const passed = sections.filter(({ id }) => {
        const section = el.querySelector(`#sec-${id}`);
        return section && section.getBoundingClientRect().top - top <= 120;
      });
      setActive((passed.at(-1) ?? sections[0]).id);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [sections]);

  const jumpTo = (id: string) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollRef.current
      ?.querySelector(`#sec-${id}`)
      ?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };

  const useExample = () => {
    if (
      filled &&
      !window.confirm("Replace what you've written with sample content?")
    ) {
      return;
    }
    loadExample();
  };

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto">
      <nav
        aria-label="Form sections"
        className="sticky top-0 z-10 flex gap-1 overflow-x-auto border-b border-border-subtle bg-background px-4 py-2 [scrollbar-width:none]"
      >
        {sections.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => jumpTo(id)}
            aria-current={active === id ? "true" : undefined}
            className={cn(
              "shrink-0 cursor-pointer rounded px-2.5 py-1.5 text-[13px]",
              active === id
                ? "bg-[var(--accent-soft)] font-medium text-[color:var(--accent-strong)]"
                : "text-muted hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 pt-4 text-[13px] sm:px-6">
        <button
          type="button"
          onClick={() => void startNewDocument(kind, user?.id ?? null)}
          className="cursor-pointer text-muted underline-offset-4 hover:text-foreground hover:underline"
        >
          Start a new {kind}
        </button>
        <button
          type="button"
          onClick={useExample}
          className="cursor-pointer text-muted underline-offset-4 hover:text-foreground hover:underline"
        >
          Load example
        </button>
      </div>

      {sections.map(({ id, component: Section }) => (
        <Section key={id} />
      ))}
      <p className="px-5 py-8 text-[13px] text-muted sm:px-6">
        Your draft saves in this browser as you type.
      </p>
    </div>
  );
}
