"use client";

import { memo } from "react";
import { ResumeDocument } from "./engine";
import { RESUME_SPECS } from "./specs";
import type { ResumeSpec, ResumeTemplate, ResumeTemplateProps } from "./types";

function createTemplate(spec: ResumeSpec): ResumeTemplate {
  const component = memo(function ResumeTemplateView({
    data,
  }: ResumeTemplateProps) {
    return <ResumeDocument spec={spec} data={data} />;
  });
  return { ...spec, component };
}

export const RESUME_TEMPLATES: ResumeTemplate[] =
  RESUME_SPECS.map(createTemplate);

export function getTemplate(id: string): ResumeTemplate {
  return RESUME_TEMPLATES.find((t) => t.id === id) ?? RESUME_TEMPLATES[0];
}
