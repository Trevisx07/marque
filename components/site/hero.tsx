"use client";

import { useDeferredValue, useState } from "react";
import { Button } from "@/components/ui/button";
import { SampleDoc } from "./sample-doc";

/** Type a name once, and a real resume and a real biodata both set it. */
export function Hero() {
  const [name, setName] = useState("");
  const typed = useDeferredValue(name.trim());
  const query = name.trim() ? `?name=${encodeURIComponent(name.trim())}` : "";

  return (
    <section className="grid overflow-hidden lg:min-h-[min(calc(100dvh-65px),960px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
      <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:py-20 lg:pl-[max(2rem,calc((100vw-1320px)/2+2rem))] lg:pr-14">
        <h1 className="type-hero">The two documents that introduce you</h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
          A resume for work. A biodata for marriage. Type your name to see
          both, then fill in the rest and download the PDF.
        </p>
        <label className="mt-9 block max-w-md">
          <span className="text-[15px] font-medium">Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            autoComplete="name"
            placeholder="Priya Sharma"
            className="mt-2 h-14 w-full rounded-md border-2 border-foreground bg-background px-4 font-display text-2xl placeholder:text-muted/55"
          />
        </label>
        <div className="mt-4 grid max-w-md grid-cols-2 gap-3">
          <Button href={`/build/resume${query}`} variant="resume" size="lg">
            Make a resume
          </Button>
          <Button href={`/build/biodata${query}`} variant="biodata" size="lg">
            Make a biodata
          </Button>
        </div>
        <p className="mt-4 text-[15px] text-muted">
          Free, and you don&apos;t need an account.
        </p>
      </div>

      <div className="grid h-[118vw] max-h-[760px] grid-cols-2 lg:h-auto lg:max-h-none">
        <div className="relative overflow-hidden bg-accent">
          <div className="absolute left-[9%] top-[9%] w-[128%] sm:w-[118%]">
            <SampleDoc kind="resume" template="ledger" name={typed} />
          </div>
        </div>
        <div className="relative overflow-hidden bg-kumkum">
          <div className="absolute left-[9%] top-[24%] w-[128%] sm:w-[118%]">
            <SampleDoc
              kind="biodata"
              template="kanjivaram"
              name={typed}
              accent="#8e1b34"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
