"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RESUME_COLORS } from "@/lib/doc/design";
import { RESUME_SPECS } from "@/templates/resume/specs";
import { cn } from "@/lib/utils";
import { SampleDoc } from "./sample-doc";

const SHOWN = ["axiom", "nocturne", "atlas", "poster", "ivy", "harbour"];

/** The same resume in different templates and colours, switched live. */
export function DesignDemo() {
  const [template, setTemplate] = useState("nocturne");
  const [accent, setAccent] = useState<string>();
  const current = RESUME_SPECS.find((spec) => spec.id === template);

  return (
    <section className="bg-surface">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="type-title">Write it once, then try every design</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            Your words stay put while the template, colour, font and spacing
            change around them. Pick one and watch the page.
          </p>
          <div
            role="group"
            aria-label="Template"
            className="mt-8 grid max-w-md grid-cols-2 border-l border-t border-border-subtle"
          >
            {RESUME_SPECS.filter((spec) => SHOWN.includes(spec.id)).map(
              (spec) => (
                <button
                  key={spec.id}
                  type="button"
                  aria-pressed={template === spec.id}
                  onClick={() => setTemplate(spec.id)}
                  className={cn(
                    "cursor-pointer border-b border-r border-border-subtle p-4 text-left",
                    template === spec.id
                      ? "bg-accent text-white"
                      : "bg-background hover:bg-accent-soft"
                  )}
                >
                  <span className="block font-display text-xl font-semibold leading-tight">
                    {spec.name}
                  </span>
                  <span
                    className={cn(
                      "text-sm",
                      template === spec.id ? "text-white/85" : "text-muted"
                    )}
                  >
                    {spec.tag}
                  </span>
                </button>
              )
            )}
          </div>
          <div
            role="group"
            aria-label="Colour"
            className="mt-6 flex flex-wrap gap-2.5"
          >
            {RESUME_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Use colour ${color}`}
                aria-pressed={accent === color}
                onClick={() => setAccent(accent === color ? undefined : color)}
                style={{ background: color }}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white"
              >
                {accent === color && <Check className="h-5 w-5" aria-hidden />}
              </button>
            ))}
          </div>
          <Button
            href={`/build/resume?template=${template}`}
            variant="resume"
            className="mt-8"
          >
            Start with {current?.name}
          </Button>
        </div>
        <SampleDoc kind="resume" template={template} accent={accent} />
      </div>
    </section>
  );
}
