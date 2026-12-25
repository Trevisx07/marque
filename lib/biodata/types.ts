import type { DesignOptions } from "@/lib/doc/design";
import type { LabelLanguage } from "./labels";

/**
 * The one biodata model. What families include varies a lot, so everything
 * is optional and empty fields never print.
 */

export const BIODATA_SCHEMA_VERSION = 1;

export type Manglik = "" | "yes" | "no" | "anshik" | "unknown";
export type FamilyType = "" | "nuclear" | "joint";
export type Diet = "" | "vegetarian" | "non-vegetarian" | "eggetarian" | "jain";
export type PhotoPosition = "top" | "center" | "bottom";
export type OmStyle = "om" | "text" | "custom" | "none";

export interface Sibling {
  id: string;
  relation: string;
  detail: string;
}

export interface BiodataData {
  personal: {
    fullName: string;
    dateOfBirth: string; // "YYYY-MM-DD"
    timeOfBirth: string; // "HH:mm"
    placeOfBirth: string;
    heightFeet: string;
    heightInches: string;
    complexion: string;
    bloodGroup: string;
    maritalStatus: string;
    motherTongue: string;
  };
  astro: {
    rashi: string;
    nakshatra: string;
    gotra: string;
    manglik: Manglik;
    kundliNote: string;
  };
  religion: {
    religion: string;
    caste: string;
    subCaste: string;
  };
  educationCareer: {
    highestEducation: string;
    educationDetail: string;
    occupation: string;
    organization: string;
    annualIncome: string;
    workLocation: string;
  };
  family: {
    fatherName: string;
    fatherOccupation: string;
    motherName: string;
    motherOccupation: string;
    siblings: Sibling[];
    familyType: FamilyType;
    familyValues: string;
    nativePlace: string;
  };
  lifestyle: {
    diet: Diet;
    hobbies: string;
    aboutMe: string;
  };
  partner: {
    enabled: boolean;
    ageRange: string;
    heightRange: string;
    education: string;
    occupation: string;
    note: string;
  };
  contact: {
    contactPerson: string;
    relation: string;
    phone: string;
    email: string;
    address: string;
    city: string;
  };
  photo: {
    dataUrl: string; // compressed base64, "" = no photo
    position: PhotoPosition;
  };
  meta: DesignOptions & {
    templateId: string;
    omStyle: OmStyle;
    /** Opening line when omStyle is "custom". */
    invocation?: string;
    language?: LabelLanguage;
  };
}

export function uid(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10);
}

export function newSibling(): Sibling {
  return { id: uid(), relation: "", detail: "" };
}

export function emptyBiodata(): BiodataData {
  return {
    personal: {
      fullName: "",
      dateOfBirth: "",
      timeOfBirth: "",
      placeOfBirth: "",
      heightFeet: "",
      heightInches: "",
      complexion: "",
      bloodGroup: "",
      maritalStatus: "",
      motherTongue: "",
    },
    astro: { rashi: "", nakshatra: "", gotra: "", manglik: "", kundliNote: "" },
    religion: { religion: "", caste: "", subCaste: "" },
    educationCareer: {
      highestEducation: "",
      educationDetail: "",
      occupation: "",
      organization: "",
      annualIncome: "",
      workLocation: "",
    },
    family: {
      fatherName: "",
      fatherOccupation: "",
      motherName: "",
      motherOccupation: "",
      siblings: [],
      familyType: "",
      familyValues: "",
      nativePlace: "",
    },
    lifestyle: { diet: "", hobbies: "", aboutMe: "" },
    partner: {
      enabled: false,
      ageRange: "",
      heightRange: "",
      education: "",
      occupation: "",
      note: "",
    },
    contact: {
      contactPerson: "",
      relation: "",
      phone: "",
      email: "",
      address: "",
      city: "",
    },
    photo: { dataUrl: "", position: "center" },
    meta: { templateId: "kumkum", omStyle: "om" },
  };
}

/** Fill in anything a document saved by an older version doesn't have. */
export function normalizeBiodata(data: Partial<BiodataData>): BiodataData {
  const base = emptyBiodata();
  return {
    personal: { ...base.personal, ...data.personal },
    astro: { ...base.astro, ...data.astro },
    religion: { ...base.religion, ...data.religion },
    educationCareer: { ...base.educationCareer, ...data.educationCareer },
    family: { ...base.family, ...data.family },
    lifestyle: { ...base.lifestyle, ...data.lifestyle },
    partner: { ...base.partner, ...data.partner },
    contact: { ...base.contact, ...data.contact },
    photo: { ...base.photo, ...data.photo },
    meta: { ...base.meta, ...data.meta },
  };
}
