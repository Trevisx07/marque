"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LANGUAGE_CHOICES, type LabelLanguage } from "@/lib/biodata/labels";
import { cn } from "@/lib/utils";
import { SampleDoc } from "./sample-doc";

/** Biodata labels in three languages. */
export function LanguageDemo() {
  const [language, setLanguage] = useState<LabelLanguage>("gu");

  return (
    <section className="overflow-hidden bg-kumkum text-white">
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 pt-20 sm:px-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20 lg:pt-24">
        <div className="order-2 h-[95vw] max-h-[680px] lg:order-1 lg:h-[680px]">
          <SampleDoc kind="biodata" template="patola" language={language} />
        </div>
        <div className="order-1 pb-4 lg:order-2 lg:pb-24">
          <h2 className="type-title">A biodata your grandparents can read</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85">
            Print the headings and labels in English, Hindi or Gujarati.
            Borders come from Indian craft: Patola weaves, temple sarees,
            jaali screens and palace arches.
          </p>
          <div role="group" aria-label="Label language" className="mt-8">
            {LANGUAGE_CHOICES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                lang={id}
                aria-pressed={language === id}
                onClick={() => setLanguage(id)}
                className={cn(
                  "block w-full max-w-md cursor-pointer border-t border-white/30 py-3 text-left font-display text-[2.1rem] leading-tight last:border-b",
                  language === id
                    ? "font-bold"
                    : "text-white/65 hover:text-white"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <Button
            href="/build/biodata?template=patola"
            className="mt-8 bg-white text-kumkum hover:bg-kumkum-soft"
          >
            Make a biodata
          </Button>
        </div>
      </div>
    </section>
  );
}
