"use client";

import { Trash2 } from "lucide-react";
import { useResumeStore } from "@/lib/store/resume";
import { FormSection } from "./form-section";
import { TextField } from "./field";
import { BulletListEditor } from "./bullet-list-editor";

const SUGGESTIONS = [
  "Certifications",
  "Languages",
  "Awards",
  "Publications",
  "Volunteering",
  "Interests",
];

/** Sections the person names themselves. */
export function CustomSections() {
  const sections = useResumeStore((s) => s.data.custom);
  const addSection = useResumeStore((s) => s.addSection);
  const updateSection = useResumeStore((s) => s.updateSection);
  const removeSection = useResumeStore((s) => s.removeSection);
  const unused = SUGGESTIONS.filter(
    (title) => !sections.some((section) => section.title === title)
  );

  return (
    <FormSection title="More sections" id="more">
      <div className="space-y-4">
        {sections.map((section) => (
          <div
            key={section.id}
            className="space-y-4 rounded-lg border border-border-subtle p-4"
          >
            <div className="flex items-end gap-2">
              <TextField
                label="Section title"
                value={section.title}
                onChange={(title) => updateSection(section.id, { title })}
                className="flex-1"
              />
              <button
                type="button"
                aria-label={`Remove ${section.title || "section"}`}
                onClick={() => removeSection(section.id)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded text-muted hover:bg-surface hover:text-danger"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <BulletListEditor
              label="Entries"
              bullets={section.items}
              onChange={(items) => updateSection(section.id, { items })}
            />
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          {[...unused, ""].map((title) => (
            <button
              key={title || "blank"}
              type="button"
              onClick={() => addSection(title)}
              className="h-9 cursor-pointer rounded-md border border-border-subtle px-3 text-[13px] text-muted hover:border-muted hover:text-foreground"
            >
              Add {title ? title.toLowerCase() : "your own section"}
            </button>
          ))}
        </div>
      </div>
    </FormSection>
  );
}
