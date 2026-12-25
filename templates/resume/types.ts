import type { ComponentType } from "react";
import type { ResumeData } from "@/lib/resume/types";
import type { FontId } from "@/lib/doc/design";

export interface ResumeTemplateProps {
  data: ResumeData;
}

export type ResumeCategory =
  | "Simple"
  | "Professional"
  | "Creative"
  | "Academic"
  | "Student";

export type ResumeSection =
  | "summary"
  | "experience"
  | "projects"
  | "education"
  | "skills"
  | "custom";

/**
 * A resume template is data, not code: pick a layout and a variant for each
 * part, and the engine draws it. To add a template, add one entry to
 * specs.ts.
 */
export interface ResumeSpec {
  id: string;
  name: string;
  tag: string;
  blurb: string;
  category: ResumeCategory;
  /** Reserved for paid templates. */
  isPremium?: boolean;
  /** Single column, plain structure: the safest choice for ATS parsers. */
  atsSafe?: boolean;

  accent: string;
  font: FontId;
  headFont?: FontId;
  /** Base body size in px on the 794px sheet. */
  size?: number;
  margin?: number;

  layout: "single" | "sidebar" | "gutter" | "timeline";
  header: "split" | "center" | "stack" | "banner" | "block" | "monogram" | "oversize";
  heading: "rule" | "ruleTop" | "caps" | "bar" | "plain" | "filled" | "serif" | "smallcaps";
  skills: "inline" | "tags" | "list" | "columns";
  /** "org" prints the employer first, the way law and banking expect. */
  lead?: "role" | "org";
  order?: ResumeSection[];

  sidebar?: {
    side: "left" | "right";
    width: number;
    tone: "tint" | "dark" | "accent" | "line";
    sections: ResumeSection[];
    /** Put the name and contact details inside the sidebar. */
    identity?: boolean;
  };
}

export interface ResumeTemplate extends ResumeSpec {
  component: ComponentType<ResumeTemplateProps>;
}
