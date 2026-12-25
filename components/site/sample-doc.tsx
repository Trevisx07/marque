"use client";

import { useMemo } from "react";
import { DocThumb } from "@/components/doc/doc-thumb";
import type { DocKind } from "@/lib/doc/kinds";
import type { DesignOptions } from "@/lib/doc/design";
import type { LabelLanguage } from "@/lib/biodata/labels";
import { exampleBiodata } from "@/lib/biodata/example";
import { exampleResume } from "@/lib/resume/example";
import { getBiodataTemplate } from "@/templates/biodata";
import { getTemplate } from "@/templates/resume";

const RESUME = exampleResume();
const BIODATA = exampleBiodata();

/** A real template filled with sample content. */
export function SampleDoc({
  kind,
  template,
  name,
  accent,
  language,
  className,
}: {
  kind: DocKind;
  template: string;
  name?: string;
  language?: LabelLanguage;
  className?: string;
} & Pick<DesignOptions, "accent">) {
  const doc = useMemo(() => {
    const meta = { templateId: template, accent };
    if (kind === "resume") {
      const { component: Template } = getTemplate(template);
      return (
        <Template
          data={{
            ...RESUME,
            contact: {
              ...RESUME.contact,
              fullName: name || RESUME.contact.fullName,
            },
            meta,
          }}
        />
      );
    }
    const { component: Template } = getBiodataTemplate(template);
    return (
      <Template
        data={{
          ...BIODATA,
          personal: {
            ...BIODATA.personal,
            fullName: name || BIODATA.personal.fullName,
          },
          meta: { ...BIODATA.meta, ...meta, language },
        }}
      />
    );
  }, [kind, template, name, accent, language]);

  return <DocThumb className={className}>{doc}</DocThumb>;
}
