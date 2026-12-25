import type { BiodataData } from "./types";
import {
  dietLabel,
  familyTypeLabel,
  formatDate,
  formatHeight,
  formatTime,
  manglikLabel,
} from "./derive";
import { translate } from "./labels";

/**
 * Turns a biodata into titled groups of label and value rows. Every
 * template draws these same groups, and empty fields never reach them.
 */

export interface Row {
  label: string;
  value: string;
}

export interface RowGroup {
  id: string;
  title: string;
  rows: Row[];
  /** Free paragraph rendered after the rows. */
  paragraph?: string;
}

const row = (label: string, value: string): Row | null =>
  value.trim() ? { label, value: value.trim() } : null;

const compact = (rows: (Row | null)[]): Row[] =>
  rows.filter((r): r is Row => r !== null);

export function biodataGroups(d: BiodataData): RowGroup[] {
  const groups: RowGroup[] = [
    {
      id: "personal",
      title: "Personal details",
      rows: compact([
        row("Date of birth", formatDate(d.personal.dateOfBirth)),
        row("Time of birth", formatTime(d.personal.timeOfBirth)),
        row("Place of birth", d.personal.placeOfBirth),
        row(
          "Height",
          formatHeight(d.personal.heightFeet, d.personal.heightInches)
        ),
        row("Complexion", d.personal.complexion),
        row("Blood group", d.personal.bloodGroup),
        row("Marital status", d.personal.maritalStatus),
        row("Mother tongue", d.personal.motherTongue),
      ]),
    },
    {
      id: "astro",
      title: "Horoscope",
      rows: compact([
        row("Rashi", d.astro.rashi),
        row("Nakshatra", d.astro.nakshatra),
        row("Gotra", d.astro.gotra),
        row("Manglik", manglikLabel(d.astro.manglik)),
        row("Kundli", d.astro.kundliNote),
      ]),
    },
    {
      id: "religion",
      title: "Community",
      rows: compact([
        row("Religion", d.religion.religion),
        row("Caste", d.religion.caste),
        row("Sub-caste", d.religion.subCaste),
      ]),
    },
    {
      id: "education",
      title: "Education and career",
      rows: compact([
        row("Education", d.educationCareer.highestEducation),
        row("Details", d.educationCareer.educationDetail),
        row("Occupation", d.educationCareer.occupation),
        row("Organisation", d.educationCareer.organization),
        row("Annual income", d.educationCareer.annualIncome),
        row("Work location", d.educationCareer.workLocation),
      ]),
    },
    {
      id: "family",
      title: "Family",
      rows: compact([
        row(
          "Father",
          [d.family.fatherName.trim(), d.family.fatherOccupation.trim()]
            .filter(Boolean)
            .join(", ")
        ),
        row(
          "Mother",
          [d.family.motherName.trim(), d.family.motherOccupation.trim()]
            .filter(Boolean)
            .join(", ")
        ),
        ...d.family.siblings.map((s) =>
          row(s.relation.trim() || "Sibling", s.detail)
        ),
        row("Family type", familyTypeLabel(d.family.familyType)),
        row("Family values", d.family.familyValues),
        row("Native place", d.family.nativePlace),
      ]),
    },
    {
      id: "lifestyle",
      title: "About me",
      rows: compact([
        row("Diet", dietLabel(d.lifestyle.diet)),
        row("Hobbies", d.lifestyle.hobbies),
      ]),
      paragraph: d.lifestyle.aboutMe.trim() || undefined,
    },
  ];

  if (d.partner.enabled) {
    groups.push({
      id: "partner",
      title: "Partner preferences",
      rows: compact([
        row("Age", d.partner.ageRange),
        row("Height", d.partner.heightRange),
        row("Education", d.partner.education),
        row("Occupation", d.partner.occupation),
      ]),
      paragraph: d.partner.note.trim() || undefined,
    });
  }

  groups.push({
    id: "contact",
    title: "Contact",
    rows: compact([
      row(
        "Contact person",
        [
          d.contact.contactPerson.trim(),
          d.contact.relation.trim() ? `(${d.contact.relation.trim()})` : "",
        ]
          .filter(Boolean)
          .join(" ")
      ),
      row("Phone", d.contact.phone),
      row("Email", d.contact.email),
      row(
        "Address",
        [d.contact.address.trim(), d.contact.city.trim()]
          .filter(Boolean)
          .join(", ")
      ),
    ]),
  });

  const language = d.meta.language;
  return groups
    .filter((group) => group.rows.length > 0 || group.paragraph)
    .map((group) => ({
      ...group,
      title: translate(group.title, language),
      rows: group.rows.map((r) => ({
        ...r,
        label: translate(r.label, language),
      })),
    }));
}
