"use client";

import { useState } from "react";
import { BIODATA_SPECS } from "@/templates/biodata/specs";
import { RESUME_SPECS } from "@/templates/resume/specs";
import type { DocKind } from "@/lib/doc/kinds";
import { cn } from "@/lib/utils";
import { TemplateCard } from "./template-card";

const ALL = [
  ...RESUME_SPECS.map((spec) => ({
    ...spec,
    kind: "resume" as DocKind,
    atsSafe: Boolean(spec.atsSafe),
  })),
  ...BIODATA_SPECS.map((spec) => ({
    ...spec,
    kind: "biodata" as DocKind,
    atsSafe: false,
  })),
];

const KINDS: { id: DocKind; label: string }[] = [
  { id: "resume", label: "Resume" },
  { id: "biodata", label: "Biodata" },
];

const chip = (active: boolean) =>
  cn(
    "h-10 cursor-pointer rounded-md border px-3.5 text-[15px]",
    active
      ? "border-foreground bg-foreground text-white"
      : "border-border-subtle text-muted hover:border-muted hover:text-foreground"
  );

/** Filter by document, style, ATS safety or words. */
export function TemplateGallery({ initialKind }: { initialKind: DocKind }) {
  const [kind, setKind] = useState<DocKind>(initialKind);
  const [category, setCategory] = useState("All");
  const [atsOnly, setAtsOnly] = useState(false);
  const [query, setQuery] = useState("");

  const ofKind = ALL.filter((template) => template.kind === kind);
  const categories = ["All", ...new Set(ofKind.map((t) => t.category))];
  const words = query.trim().toLowerCase();
  const shown = ofKind.filter(
    (t) =>
      (category === "All" || t.category === category) &&
      (!atsOnly || t.atsSafe) &&
      `${t.name} ${t.tag} ${t.blurb} ${t.category}`.toLowerCase().includes(words)
  );
  const reset = () => {
    setCategory("All");
    setAtsOnly(false);
    setQuery("");
  };

  return (
    <>
      <div className="flex gap-8 border-b border-border-subtle">
        {KINDS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={kind === id}
            onClick={() => {
              setKind(id);
              reset();
            }}
            className={cn(
              "-mb-px cursor-pointer border-b-[3px] pb-3 font-display text-2xl font-semibold",
              kind !== id
                ? "border-transparent text-muted hover:text-foreground"
                : id === "resume"
                  ? "border-accent"
                  : "border-kumkum"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
            className={chip(category === name)}
          >
            {name}
          </button>
        ))}
        {kind === "resume" && (
          <button
            type="button"
            aria-pressed={atsOnly}
            onClick={() => setAtsOnly(!atsOnly)}
            className={chip(atsOnly)}
          >
            ATS friendly
          </button>
        )}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search templates"
          placeholder="Search templates"
          className="h-10 w-full rounded-md border border-[#b9c0cf] px-3 text-[15px] sm:ml-auto sm:w-56"
        />
      </div>
      <p aria-live="polite" className="sr-only">
        {shown.length} templates
      </p>
      {shown.length ? (
        <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 md:grid-cols-3 lg:grid-cols-4">
          {shown.map(({ kind: k, id, name, tag }) => (
            <li key={id}>
              <TemplateCard kind={k} id={id} name={name} tag={tag} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-14 text-lg text-muted">
          No template matches.{" "}
          <button
            type="button"
            onClick={reset}
            className="cursor-pointer text-accent underline underline-offset-4"
          >
            Clear the filters
          </button>
        </p>
      )}
    </>
  );
}
