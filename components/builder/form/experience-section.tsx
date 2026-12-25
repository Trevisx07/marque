"use client";

import { memo } from "react";
import { useResumeStore } from "@/lib/store/resume";
import type { ExperienceItem } from "@/lib/resume/types";
import { FormSection, AddItemButton } from "./form-section";
import { TextField, CheckboxField } from "./field";
import { BulletListEditor } from "./bullet-list-editor";
import { ItemControls } from "./item-controls";

const ExperienceEditor = memo(function ExperienceEditor({
  item,
  index,
  count,
}: {
  item: ExperienceItem;
  index: number;
  count: number;
}) {
  const updateItem = useResumeStore((s) => s.updateItem);
  const removeItem = useResumeStore((s) => s.removeItem);
  const duplicateItem = useResumeStore((s) => s.duplicateItem);
  const moveItem = useResumeStore((s) => s.moveItem);

  const patch = (p: Partial<ExperienceItem>) =>
    updateItem("experience", item.id, p);

  return (
    <div className="rounded-lg border border-border-subtle bg-surface p-4">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[13px] text-muted">
          Role {index + 1}
        </span>
        <ItemControls
          onMoveUp={() => moveItem("experience", item.id, -1)}
          onMoveDown={() => moveItem("experience", item.id, 1)}
          onDuplicate={() => duplicateItem("experience", item.id)}
          onRemove={() => removeItem("experience", item.id)}
          canMoveUp={index > 0}
          canMoveDown={index < count - 1}
        />
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <TextField
          label="Role"
          value={item.role}
          onChange={(role) => patch({ role })}
          placeholder="Senior Product Designer"
          className="col-span-2"
        />
        <TextField
          label="Company"
          value={item.company}
          onChange={(company) => patch({ company })}
          placeholder="Kivo Payments"
        />
        <TextField
          label="Location"
          value={item.location}
          onChange={(location) => patch({ location })}
          placeholder="Bengaluru"
        />
        <TextField
          label="Start"
          type="month"
          value={item.startDate}
          onChange={(startDate) => patch({ startDate })}
        />
        <TextField
          label="End"
          type="month"
          value={item.endDate}
          onChange={(endDate) => patch({ endDate })}
          disabled={item.current}
        />
      </div>
      <CheckboxField
        label="Currently work here"
        checked={item.current}
        onChange={(current) => patch({ current, ...(current ? { endDate: "" } : {}) })}
        className="mt-3"
      />

      <div className="mt-4">
        <BulletListEditor
          bullets={item.bullets}
          onChange={(bullets) => patch({ bullets })}
          placeholder="Led a 5-engineer team shipping the payments dashboard"
        />
      </div>
    </div>
  );
});

export function ExperienceSection() {
  const items = useResumeStore((s) => s.data.experience);
  const addItem = useResumeStore((s) => s.addItem);

  return (
    <FormSection title="Experience" id="experience">
      <div className="space-y-4">
        {items.map((item, i) => (
          <ExperienceEditor
            key={item.id}
            item={item}
            index={i}
            count={items.length}
          />
        ))}
        <AddItemButton label="Add role" onClick={() => addItem("experience")} />
      </div>
    </FormSection>
  );
}
