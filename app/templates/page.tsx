import type { Metadata } from "next";
import { PageShell } from "@/components/site/page-shell";
import { TemplateGallery } from "@/components/site/template-gallery";
import { BIODATA_COUNT, RESUME_COUNT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Resume and biodata templates",
  description: `${RESUME_COUNT} resume and ${BIODATA_COUNT} marriage biodata templates. Pick one, fill it in and download the PDF for free.`,
  alternates: { canonical: "/templates" },
};

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  return (
    <PageShell>
      <div className="mx-auto max-w-[1320px] px-5 pb-24 pt-14 sm:px-8 sm:pt-20">
        <h1 className="type-title">Templates</h1>
        <p className="mb-10 mt-4 max-w-xl text-lg leading-relaxed text-muted">
          Every one is free. You can change the colour, font and spacing, or
          switch to another at any time.
        </p>
        <TemplateGallery
          initialKind={kind === "biodata" ? "biodata" : "resume"}
        />
      </div>
    </PageShell>
  );
}
