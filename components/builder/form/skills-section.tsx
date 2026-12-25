"use client";

import { useResumeStore } from "@/lib/store/resume";
import { FormSection } from "./form-section";
import { ChipInput } from "./chip-input";

export function SkillsSection() {
  const skills = useResumeStore((s) => s.data.skills);
  const setSkills = useResumeStore((s) => s.setSkills);

  return (
    <FormSection title="Skills" id="skills">
      <ChipInput
        label="Skills (press Enter after each one)"
        value={skills}
        onChange={setSkills}
        placeholder="Figma, React, SQL"
      />
    </FormSection>
  );
}
