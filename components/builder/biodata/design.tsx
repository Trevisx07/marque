"use client";

import { useBiodataStore } from "@/lib/store/biodata";
import type { OmStyle } from "@/lib/biodata/types";
import { LANGUAGE_CHOICES, type LabelLanguage } from "@/lib/biodata/labels";
import { SegmentedField, TextField } from "@/components/builder/form/field";

const OPENINGS: { value: OmStyle; label: string }[] = [
  { value: "om", label: "ॐ" },
  { value: "text", label: "श्री गणेशाय नमः" },
  { value: "custom", label: "Your own" },
  { value: "none", label: "None" },
];

/** Label language and the opening line above the name. */
export function BiodataDesign() {
  const meta = useBiodataStore((s) => s.data.meta);
  const setSection = useBiodataStore((s) => s.setSection);

  return (
    <div className="space-y-5">
      <SegmentedField
        label="Label language"
        value={meta.language ?? "en"}
        onChange={(value) =>
          setSection("meta", { language: (value || "en") as LabelLanguage })
        }
        options={LANGUAGE_CHOICES.map(({ id, label }) => ({
          value: id,
          label,
        }))}
        hint="Headings and labels change. What you typed stays as it is."
      />
      <SegmentedField
        label="Opening line"
        value={meta.omStyle}
        onChange={(value) =>
          setSection("meta", { omStyle: (value || "none") as OmStyle })
        }
        options={OPENINGS}
      />
      {meta.omStyle === "custom" && (
        <TextField
          label="Your opening line"
          value={meta.invocation ?? ""}
          onChange={(invocation) => setSection("meta", { invocation })}
          placeholder="Jai Jinendra, Ik Onkar, Bismillah, or a verse"
        />
      )}
    </div>
  );
}
