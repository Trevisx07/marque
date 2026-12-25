"use client";

import { useResumeStore } from "@/lib/store/resume";
import { FormSection } from "./form-section";
import { TextAreaField } from "./field";

export function SummarySection() {
  const summary = useResumeStore((s) => s.data.summary);
  const setSummary = useResumeStore((s) => s.setSummary);

  return (
    <FormSection title="Summary" id="summary">
      <TextAreaField
        label="Professional summary"
        value={summary}
        onChange={setSummary}
        rows={4}
        placeholder="Two or three specific lines. For example: Product designer with 6 years across fintech and SaaS."
      />
    </FormSection>
  );
}
