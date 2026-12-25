import type { DesignOptions } from "@/lib/doc/design";

/** The one resume model. Every template and form section uses this shape. */

export const RESUME_SCHEMA_VERSION = 1;

export interface ResumeLink {
  id: string;
  label: string;
  url: string;
}

export interface Contact {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  links: ResumeLink[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  /** "YYYY-MM" (native month input format) */
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  score: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  link: string;
  description: string;
  bullets: string[];
}

/** Free-form section: certifications, awards, languages and so on. */
export interface CustomSection {
  id: string;
  title: string;
  items: string[];
}

export interface ResumeMeta extends DesignOptions {
  templateId: string;
}

export interface ResumeData {
  contact: Contact;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  projects: ProjectItem[];
  custom: CustomSection[];
  meta: ResumeMeta;
}

/** The three list sections that share add/remove/duplicate/move behavior. */
export type RepeatableKey = "experience" | "education" | "projects";
export type RepeatableItem<K extends RepeatableKey> = ResumeData[K][number];

export function uid(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10);
}

export function newExperience(): ExperienceItem {
  return {
    id: uid(),
    role: "",
    company: "",
    location: "",
    startDate: "",
    endDate: "",
    current: false,
    bullets: [""],
  };
}

export function newEducation(): EducationItem {
  return {
    id: uid(),
    degree: "",
    institution: "",
    location: "",
    startDate: "",
    endDate: "",
    score: "",
  };
}

export function newProject(): ProjectItem {
  return { id: uid(), name: "", link: "", description: "", bullets: [""] };
}

export function newItem<K extends RepeatableKey>(key: K): RepeatableItem<K> {
  switch (key) {
    case "experience":
      return newExperience() as RepeatableItem<K>;
    case "education":
      return newEducation() as RepeatableItem<K>;
    default:
      return newProject() as RepeatableItem<K>;
  }
}

export function emptyResume(): ResumeData {
  return {
    contact: {
      fullName: "",
      title: "",
      email: "",
      phone: "",
      location: "",
      links: [],
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    projects: [],
    custom: [],
    meta: { templateId: "onyx" },
  };
}

/** Fill in anything a document saved by an older version doesn't have. */
export function normalizeResume(data: Partial<ResumeData>): ResumeData {
  const base = emptyResume();
  return {
    ...base,
    ...data,
    contact: { ...base.contact, ...data.contact },
    meta: { ...base.meta, ...data.meta },
  };
}
