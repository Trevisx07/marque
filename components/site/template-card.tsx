import Link from "next/link";
import type { DocKind } from "@/lib/doc/kinds";
import { SampleDoc } from "./sample-doc";

export interface TemplateSummary {
  kind: DocKind;
  id: string;
  name: string;
  tag: string;
}

export function TemplateCard({ kind, id, name, tag }: TemplateSummary) {
  return (
    <Link href={`/templates/${id}`} className="group block">
      <SampleDoc
        kind={kind}
        template={id}
        className="transition-transform duration-200 group-hover:-translate-y-1"
      />
      <span className="mt-4 block font-display text-xl font-semibold leading-tight">
        {name}
      </span>
      <span className="text-[15px] text-muted">
        {tag}, {kind}
      </span>
    </Link>
  );
}
