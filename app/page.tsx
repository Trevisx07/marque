import Link from "next/link";
import { DesignDemo } from "@/components/site/design-demo";
import { Hero } from "@/components/site/hero";
import { LanguageDemo } from "@/components/site/language-demo";
import { PageShell } from "@/components/site/page-shell";
import { Pricing } from "@/components/site/pricing";
import { Questions } from "@/components/site/questions";
import { TemplateCard } from "@/components/site/template-card";
import { BIODATA_COUNT, RESUME_COUNT, TEMPLATE_COUNT } from "@/lib/site";
import { BIODATA_SPECS } from "@/templates/biodata/specs";
import { RESUME_SPECS } from "@/templates/resume/specs";

const PICKS = [
  { kind: "resume" as const, id: "onyx" },
  { kind: "biodata" as const, id: "jharokha" },
  { kind: "resume" as const, id: "folio" },
  { kind: "biodata" as const, id: "veda" },
  { kind: "biodata" as const, id: "lotus" },
  { kind: "resume" as const, id: "aether" },
  { kind: "biodata" as const, id: "mehndi" },
  { kind: "resume" as const, id: "campus" },
].map(({ kind, id }) => {
  const specs = kind === "resume" ? RESUME_SPECS : BIODATA_SPECS;
  const { name, tag } = specs.find((spec) => spec.id === id)!;
  return { kind, id, name, tag };
});

const DETAILS = [
  {
    title: "Pages break cleanly",
    text: "A job or a family detail is never cut in half across two pages. The PDF breaks exactly where the preview does.",
  },
  {
    title: "Text stays text",
    text: "Recruiters can search and copy it, links stay clickable, and tracking software can read it.",
  },
  {
    title: "Empty fields disappear",
    text: "Skip whatever doesn't apply. Headings with nothing under them are left out.",
  },
  {
    title: "Your draft is kept",
    text: "It saves in your browser as you type. Sign in if you want it on another device too.",
  },
];

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <DesignDemo />
      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="type-title max-w-xl">
            {RESUME_COUNT} resumes and {BIODATA_COUNT} biodata designs
          </h2>
          <Link
            href="/templates"
            className="text-lg font-medium text-accent underline underline-offset-4"
          >
            See all {TEMPLATE_COUNT} templates
          </Link>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
          {PICKS.map((pick) => (
            <li key={pick.id}>
              <TemplateCard {...pick} />
            </li>
          ))}
        </ul>
      </section>
      <LanguageDemo />
      <section className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-28">
        <h2 className="type-title max-w-xl">The details are taken care of</h2>
        <dl className="mt-10 grid gap-x-16 gap-y-8 md:grid-cols-2">
          {DETAILS.map(({ title, text }) => (
            <div key={title} className="border-t-2 border-foreground pt-4">
              <dt className="font-display text-2xl font-semibold">{title}</dt>
              <dd className="mt-2 max-w-md leading-relaxed text-muted">
                {text}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <Pricing />
      <Questions />
    </PageShell>
  );
}
