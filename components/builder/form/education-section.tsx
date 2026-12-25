"use client";

import { memo } from "react";
import { useResumeStore } from "@/lib/store/resume";
import type { EducationItem } from "@/lib/resume/types";
import { FormSection, AddItemButton } from "./form-section";
import { TextField } from "./field";
import { ItemControls } from "./item-controls";

const EducationEditor = memo(function EducationEditor({
  item,
  index,
  count,
}: {
  item: EducationItem;
  index: number;
  count: number;
}) {
  const updateItem = useResumeStore((s) => s.updateItem);
  const removeItem = useResumeStore((s) => s.removeItem);
  const duplicateItem = useResumeStore((s) => s.duplicateItem);
  const moveItem = useResumeStore((s) => s.moveItem);

  const patch = (p: Partial<EducationItem>) =>
    updateItem("education", item.id, p);

  return (
    <div className="rounded-lg border border-border-subtle bg-surface p-4">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[13px] text-muted">
          Education {index + 1}
        </span>
        <ItemControls
          onMoveUp={() => moveItem("education", item.id, -1)}
          onMoveDown={() => moveItem("education", item.id, 1)}
          onDuplicate={() => duplicateItem("education", item.id)}
          onRemove={() => removeItem("education", item.id)}
          canMoveUp={index > 0}
          canMoveDown={index < count - 1}
        />
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <TextField
          label="Degree"
          value={item.degree}
          onChange={(degree) => patch({ degree })}
          placeholder="B.Tech, Computer Science"
          className="col-span-2"
        />
        <TextField
          label="Institution"
          value={item.institution}
          onChange={(institution) => patch({ institution })}
          placeholder="IIT Delhi"
        />
        <TextField
          label="Location"
          value={item.location}
          onChange={(location) => patch({ location })}
          placeholder="New Delhi"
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
        />
        <TextField
          label="Score"
          value={item.score}
          onChange={(score) => patch({ score })}
          placeholder="8.7 CGPA"
          className="col-span-2"
        />
      </div>
    </div>
  );
});

export function EducationSection() {
  const items = useResumeStore((s) => s.data.education);
  const addItem = useResumeStore((s) => s.addItem);

  return (
    <FormSection title="Education" id="education">
      <div className="space-y-4">
        {items.map((item, i) => (
          <EducationEditor
            key={item.id}
            item={item}
            index={i}
            count={items.length}
          />
        ))}
        <AddItemButton
          label="Add education"
          onClick={() => addItem("education")}
        />
      </div>
    </FormSection>
  );
}
