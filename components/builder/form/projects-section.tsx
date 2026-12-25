"use client";

import { memo } from "react";
import { useResumeStore } from "@/lib/store/resume";
import type { ProjectItem } from "@/lib/resume/types";
import { isUrlish } from "@/lib/resume/derive";
import { FormSection, AddItemButton } from "./form-section";
import { TextField, TextAreaField } from "./field";
import { BulletListEditor } from "./bullet-list-editor";
import { ItemControls } from "./item-controls";

const ProjectEditor = memo(function ProjectEditor({
  item,
  index,
  count,
}: {
  item: ProjectItem;
  index: number;
  count: number;
}) {
  const updateItem = useResumeStore((s) => s.updateItem);
  const removeItem = useResumeStore((s) => s.removeItem);
  const duplicateItem = useResumeStore((s) => s.duplicateItem);
  const moveItem = useResumeStore((s) => s.moveItem);

  const patch = (p: Partial<ProjectItem>) => updateItem("projects", item.id, p);

  const linkError =
    item.link.trim() && !isUrlish(item.link)
      ? "Doesn't look like a URL"
      : undefined;

  return (
    <div className="rounded-lg border border-border-subtle bg-surface p-4">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[13px] text-muted">
          Project {index + 1}
        </span>
        <ItemControls
          onMoveUp={() => moveItem("projects", item.id, -1)}
          onMoveDown={() => moveItem("projects", item.id, 1)}
          onDuplicate={() => duplicateItem("projects", item.id)}
          onRemove={() => removeItem("projects", item.id)}
          canMoveUp={index > 0}
          canMoveDown={index < count - 1}
        />
      </div>

      <div className="space-y-4">
        <TextField
          label="Project name"
          value={item.name}
          onChange={(name) => patch({ name })}
          placeholder="Mudra: UPI for feature phones"
        />
        <TextField
          label="Link"
          type="url"
          value={item.link}
          onChange={(link) => patch({ link })}
          placeholder="github.com/priya/mudra"
          error={linkError}
        />
        <TextAreaField
          label="Description"
          value={item.description}
          onChange={(description) => patch({ description })}
          rows={2}
          placeholder="One line on what it is and why it mattered."
        />
        <BulletListEditor
          bullets={item.bullets}
          onChange={(bullets) => patch({ bullets })}
          placeholder="Voice-led flows in Hindi and Kannada, tested with 24 users"
        />
      </div>
    </div>
  );
});

export function ProjectsSection() {
  const items = useResumeStore((s) => s.data.projects);
  const addItem = useResumeStore((s) => s.addItem);

  return (
    <FormSection title="Projects" id="projects">
      <div className="space-y-4">
        {items.map((item, i) => (
          <ProjectEditor
            key={item.id}
            item={item}
            index={i}
            count={items.length}
          />
        ))}
        <AddItemButton label="Add project" onClick={() => addItem("projects")} />
      </div>
    </FormSection>
  );
}
