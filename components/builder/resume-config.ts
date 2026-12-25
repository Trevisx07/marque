"use client";

import { flushResumeSave, useResumeStore, useSaveStatus } from "@/lib/store/resume";
import type { ResumeData } from "@/lib/resume/types";
import { exampleResume } from "@/lib/resume/example";
import { resumeHasContent } from "@/lib/doc/drafts";
import { RESUME_COLORS } from "@/lib/doc/design";
import { RESUME_TEMPLATES, getTemplate } from "@/templates/resume";
import { ContactSection } from "./form/contact-section";
import { SummarySection } from "./form/summary-section";
import { ExperienceSection } from "./form/experience-section";
import { EducationSection } from "./form/education-section";
import { SkillsSection } from "./form/skills-section";
import { ProjectsSection } from "./form/projects-section";
import { CustomSections } from "./form/custom-section";
import type { BuilderConfig } from "./shared/types";

export const RESUME_CONFIG: BuilderConfig<ResumeData> = {
  kind: "resume",
  useStore: useResumeStore,
  useStatus: useSaveStatus,
  flush: flushResumeSave,
  templates: RESUME_TEMPLATES,
  getTemplate,
  example: exampleResume(),
  hasContent: resumeHasContent,
  setName: (fullName) => useResumeStore.getState().setContact({ fullName }),
  colors: RESUME_COLORS,
  sections: [
    { id: "contact", label: "Contact", component: ContactSection },
    { id: "summary", label: "Summary", component: SummarySection },
    { id: "experience", label: "Experience", component: ExperienceSection },
    { id: "education", label: "Education", component: EducationSection },
    { id: "skills", label: "Skills", component: SkillsSection },
    { id: "projects", label: "Projects", component: ProjectsSection },
    { id: "more", label: "More", component: CustomSections },
  ],
};
