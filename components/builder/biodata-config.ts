"use client";

import {
  flushBiodataSave,
  useBiodataSaveStatus,
  useBiodataStore,
} from "@/lib/store/biodata";
import type { BiodataData } from "@/lib/biodata/types";
import { exampleBiodata } from "@/lib/biodata/example";
import { biodataHasContent } from "@/lib/doc/drafts";
import { BIODATA_COLORS } from "@/lib/doc/design";
import { BIODATA_TEMPLATES, getBiodataTemplate } from "@/templates/biodata";
import {
  AstroSection,
  ContactSection,
  EducationCareerSection,
  FamilySection,
  LifestyleSection,
  PartnerSection,
  PersonalSection,
  ReligionSection,
} from "./biodata/sections";
import { PhotoSection } from "./biodata/photo-section";
import { BiodataDesign } from "./biodata/design";
import type { BuilderConfig } from "./shared/types";

export const BIODATA_CONFIG: BuilderConfig<BiodataData> = {
  kind: "biodata",
  useStore: useBiodataStore,
  useStatus: useBiodataSaveStatus,
  flush: flushBiodataSave,
  templates: BIODATA_TEMPLATES,
  getTemplate: getBiodataTemplate,
  example: exampleBiodata(),
  hasContent: biodataHasContent,
  setName: (fullName) =>
    useBiodataStore.getState().setSection("personal", { fullName }),
  colors: BIODATA_COLORS,
  designExtras: BiodataDesign,
  sections: [
    { id: "personal", label: "Personal", component: PersonalSection },
    { id: "photo", label: "Photo", component: PhotoSection },
    { id: "astro", label: "Horoscope", component: AstroSection },
    { id: "religion", label: "Community", component: ReligionSection },
    { id: "career", label: "Career", component: EducationCareerSection },
    { id: "family", label: "Family", component: FamilySection },
    { id: "lifestyle", label: "About you", component: LifestyleSection },
    { id: "partner", label: "Partner", component: PartnerSection },
    { id: "contact", label: "Contact", component: ContactSection },
  ],
};
