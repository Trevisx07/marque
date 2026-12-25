"use client";

import { flushBiodataSave, useBiodataStore } from "@/lib/store/biodata";
import { flushResumeSave, useResumeStore } from "@/lib/store/resume";
import {
  BIODATA_SCHEMA_VERSION,
  emptyBiodata,
  normalizeBiodata,
  type BiodataData,
} from "@/lib/biodata/types";
import {
  RESUME_SCHEMA_VERSION,
  emptyResume,
  normalizeResume,
  type ResumeData,
} from "@/lib/resume/types";
import {
  hasCustomContent,
  hasEducationContent,
  hasExperienceContent,
  hasProjectContent,
} from "@/lib/resume/derive";
import { biodataGroups } from "@/lib/biodata/rows";
import type { DocKind } from "./kinds";

/**
 * The draft being edited lives in this browser, one per document kind.
 * Everything outside the builders (sign-in, sign-out, My documents) reads
 * and replaces it through these functions.
 */

export type DocData = ResumeData | BiodataData;

export interface Draft {
  title: string;
  data: DocData;
}

export const SCHEMA_VERSION: Record<DocKind, number> = {
  resume: RESUME_SCHEMA_VERSION,
  biodata: BIODATA_SCHEMA_VERSION,
};

/** Load whatever is in localStorage. A no-op once the store is loaded. */
export async function loadDraft(kind: DocKind): Promise<void> {
  const { persist } = kind === "resume" ? useResumeStore : useBiodataStore;
  if (!persist.hasHydrated()) await persist.rehydrate();
}

export function getDraft(kind: DocKind): Draft {
  const { data, docTitle } =
    kind === "resume" ? useResumeStore.getState() : useBiodataStore.getState();
  return { data, title: docTitle.trim() || `Untitled ${kind}` };
}

export function setDraft(kind: DocKind, draft: Draft): void {
  if (kind === "resume") {
    useResumeStore.setState({
      data: normalizeResume(draft.data as ResumeData),
      docTitle: draft.title,
    });
    flushResumeSave();
  } else {
    useBiodataStore.setState({
      data: normalizeBiodata(draft.data as BiodataData),
      docTitle: draft.title,
    });
    flushBiodataSave();
  }
}

export function clearDraft(kind: DocKind): void {
  setDraft(kind, {
    title: `Untitled ${kind}`,
    data: kind === "resume" ? emptyResume() : emptyBiodata(),
  });
}

export function resumeHasContent(data: ResumeData): boolean {
  const c = data.contact;
  return (
    [c.fullName, c.title, c.email, c.phone, c.location, data.summary].some(
      (value) => value.trim()
    ) ||
    c.links.some((link) => link.url.trim()) ||
    data.skills.some((skill) => skill.trim()) ||
    data.experience.some(hasExperienceContent) ||
    data.education.some(hasEducationContent) ||
    data.projects.some(hasProjectContent) ||
    data.custom.some(hasCustomContent)
  );
}

export function biodataHasContent(data: BiodataData): boolean {
  return (
    Boolean(data.personal.fullName.trim() || data.photo.dataUrl) ||
    biodataGroups(data).length > 0
  );
}

export function draftHasContent(kind: DocKind): boolean {
  const { data } = getDraft(kind);
  return kind === "resume"
    ? resumeHasContent(data as ResumeData)
    : biodataHasContent(data as BiodataData);
}
