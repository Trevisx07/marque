"use client";

import { useMemo, useState } from "react";
import { Check, Lock } from "lucide-react";
import { FONT_CHOICES, type Density, type FontId } from "@/lib/doc/design";
import { DocThumb } from "@/components/doc/doc-thumb";
import { SegmentedField, SelectField } from "@/components/builder/form/field";
import { usePlan } from "@/lib/billing/use-plan";
import { cn } from "@/lib/utils";
import type { BuilderConfig, DocumentShape } from "./types";

const SPACING: { value: Density; label: string }[] = [
  { value: "compact", label: "Compact" },
  { value: "normal", label: "Normal" },
  { value: "relaxed", label: "Relaxed" },
];

/** Colour, font, spacing and templates, next to the live preview. */
export function DesignPanel<TData extends DocumentShape>({
  config,
}: {
  config: BuilderConfig<TData>;
}) {
  const { useStore, templates, getTemplate, colors, example, hasContent } =
    config;
  const data = useStore((s) => s.data);
  const setMeta = useStore((s) => s.setMeta);
  const { plan } = usePlan();
  const [category, setCategory] = useState("All");

  const { templateId, accent, font, density } = data.meta;
  const current = getTemplate(templateId);
  const categories = ["All", ...new Set(templates.map((t) => t.category))];
  const shown = templates.filter(
    (t) => category === "All" || t.category === category
  );
  // Blank thumbnails say nothing, so an empty draft shows sample content
  const sample = useMemo(
    () => (hasContent(data) ? data : { ...example, meta: data.meta }),
    [data, example, hasContent]
  );
  const Extras = config.designExtras;

  return (
    <div className="h-full overflow-y-auto px-5 py-6 sm:px-6">
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-[13px] font-medium">Colour</p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMeta({ accent: undefined })}
              aria-pressed={!accent}
              className={cn(
                "h-8 cursor-pointer rounded border px-3 text-[13px]",
                accent
                  ? "border-border-subtle text-muted hover:text-foreground"
                  : "border-[color:var(--accent)] bg-[var(--accent-soft)] text-[color:var(--accent-strong)]"
              )}
            >
              Original
            </button>
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Use colour ${color}`}
                aria-pressed={accent === color}
                onClick={() => setMeta({ accent: color })}
                style={{ background: color }}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white"
              >
                {accent === color && <Check className="h-4 w-4" aria-hidden />}
              </button>
            ))}
            <label className="flex h-8 cursor-pointer items-center gap-2 rounded border border-border-subtle px-2 text-[13px] text-muted hover:text-foreground">
              <input
                type="color"
                value={accent ?? current.accent}
                onChange={(e) => setMeta({ accent: e.target.value })}
                className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
              />
              Custom
            </label>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            label="Font"
            value={font ?? ""}
            onChange={(value) =>
              setMeta({ font: (value || undefined) as FontId | undefined })
            }
            placeholder="Template font"
            options={FONT_CHOICES.map(({ id, label }) => ({
              value: id,
              label,
            }))}
          />
          <SegmentedField
            label="Spacing"
            value={density ?? "normal"}
            onChange={(value) =>
              setMeta({ density: (value || "normal") as Density })
            }
            options={SPACING}
          />
        </div>
        {Extras && <Extras />}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">Templates</h2>
        <div
          role="group"
          aria-label="Filter templates"
          className="flex flex-wrap gap-1"
        >
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
              className={cn(
                "cursor-pointer rounded px-2 py-1 text-[13px]",
                category === name
                  ? "bg-surface-2 font-medium text-foreground"
                  : "text-muted hover:text-foreground"
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 xl:grid-cols-3">
        {shown.map((template) => {
          const active = template.id === current.id;
          const locked = Boolean(template.isPremium) && plan === "free";
          return (
            <button
              key={template.id}
              type="button"
              aria-pressed={active}
              aria-label={
                locked
                  ? `${template.name} template, paid plan`
                  : `Use ${template.name} template`
              }
              onClick={() =>
                locked
                  ? window.open("/#pricing", "_blank")
                  : setMeta({ templateId: template.id })
              }
              className="group cursor-pointer text-left"
            >
              <DocThumb
                className={
                  active
                    ? "outline-2 outline-offset-2 outline-[color:var(--accent)]"
                    : "group-hover:outline-2 group-hover:outline-offset-2 group-hover:outline-border-subtle"
                }
              >
                <template.component data={sample} />
              </DocThumb>
              <span className="mt-2.5 flex items-center gap-1.5 text-sm font-medium">
                {template.name}
                {locked && <Lock className="h-3.5 w-3.5" aria-hidden />}
              </span>
              <span className="block text-[13px] text-muted">
                {template.tag}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
