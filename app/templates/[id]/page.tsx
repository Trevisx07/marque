import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/site/page-shell";
import { SampleDoc } from "@/components/site/sample-doc";
import { TemplateCard } from "@/components/site/template-card";
import { Button } from "@/components/ui/button";
import type { DocKind } from "@/lib/doc/kinds";
import { BIODATA_SPECS } from "@/templates/biodata/specs";
import { RESUME_SPECS } from "@/templates/resume/specs";

interface Props {
  params: Promise<{ id: string }>;
}

function findTemplate(id: string) {
  const resume = RESUME_SPECS.find((spec) => spec.id === id);
  if (resume) return { kind: "resume" as DocKind, spec: resume };
  const biodata = BIODATA_SPECS.find((spec) => spec.id === id);
  return biodata ? { kind: "biodata" as DocKind, spec: biodata } : null;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return [...RESUME_SPECS, ...BIODATA_SPECS].map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const found = findTemplate(id);
  if (!found) return {};
  return {
    title: `${found.spec.name} ${found.kind} template`,
    description: `${found.spec.blurb} Fill it in online and download the PDF for free.`,
    alternates: { canonical: `/templates/${id}` },
  };
}

export default async function TemplatePage({ params }: Props) {
  const { id } = await params;
  const found = findTemplate(id);
  if (!found) notFound();
  const { kind, spec } = found;
  const specs = kind === "resume" ? RESUME_SPECS : BIODATA_SPECS;
  const at = specs.findIndex((other) => other.id === id);
  const others = [1, 2, 3, 4].map((step) => specs[(at + step) % specs.length]);

  const facts = [
    "Free, with no watermark",
    "Colour, font and spacing can be changed",
    kind === "biodata"
      ? "Labels in English, Hindi or Gujarati"
      : "atsSafe" in spec && spec.atsSafe
        ? "ATS friendly: one column and plain headings"
        : "Best for sending directly or printing",
  ];

  return (
    <PageShell>
      <div className="bg-surface">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:py-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Link
              href={`/templates?kind=${kind}`}
              className="text-[15px] text-muted underline underline-offset-4 hover:text-foreground"
            >
              All {kind} templates
            </Link>
            <h1 className="type-hero mt-6">{spec.name}</h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
              {spec.blurb}
            </p>
            <Button
              href={`/build/${kind}?template=${id}`}
              variant={kind}
              size="lg"
              className="mt-8"
            >
              Use this template
            </Button>
            <ul className="mt-8 max-w-md border-t border-border-subtle">
              {facts.map((fact) => (
                <li key={fact} className="border-b border-border-subtle py-3">
                  {fact}
                </li>
              ))}
            </ul>
          </div>
          <SampleDoc kind={kind} template={id} />
        </div>
      </div>
      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8">
        <h2 className="type-title">More {kind} templates</h2>
        <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
          {others.map(({ id: other, name, tag }) => (
            <li key={other}>
              <TemplateCard kind={kind} id={other} name={name} tag={tag} />
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
