import type { Diet, FamilyType, Manglik } from "./types";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "1999-04-18" → "18 April 1999". Unparseable values pass through. */
export function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${Number(match[3])} ${month} ${match[1]}` : value;
}

/** "06:25" → "06:25 AM". */
export function formatTime(value: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return value;
  const hours = Number(match[1]);
  const suffix = hours >= 12 ? "PM" : "AM";
  const display = hours % 12 === 0 ? 12 : hours % 12;
  return `${String(display).padStart(2, "0")}:${match[2]} ${suffix}`;
}

/** ("5","4") → 5'4" (163 cm). Either part may be missing. */
export function formatHeight(feet: string, inches: string): string {
  const ft = parseInt(feet, 10);
  if (Number.isNaN(ft)) return "";
  const inch = parseInt(inches, 10) || 0;
  const cm = Math.round(ft * 30.48 + inch * 2.54);
  return `${ft}'${inch}" (${cm} cm)`;
}

export function heightCm(feet: string, inches: string): number | null {
  const ft = parseInt(feet, 10);
  if (Number.isNaN(ft)) return null;
  const inch = parseInt(inches, 10) || 0;
  return Math.round(ft * 30.48 + inch * 2.54);
}

export const MANGLIK_LABELS: Record<Exclude<Manglik, "">, string> = {
  yes: "Yes",
  no: "No",
  anshik: "Anshik (Partial)",
  unknown: "Don't know",
};

export const FAMILY_TYPE_LABELS: Record<Exclude<FamilyType, "">, string> = {
  nuclear: "Nuclear family",
  joint: "Joint family",
};

export const DIET_LABELS: Record<Exclude<Diet, "">, string> = {
  vegetarian: "Vegetarian",
  "non-vegetarian": "Non-vegetarian",
  eggetarian: "Eggetarian",
  jain: "Jain (no onion/garlic)",
};

export function manglikLabel(value: Manglik): string {
  return value ? MANGLIK_LABELS[value] : "";
}

export function familyTypeLabel(value: FamilyType): string {
  return value ? FAMILY_TYPE_LABELS[value] : "";
}

export function dietLabel(value: Diet): string {
  return value ? DIET_LABELS[value] : "";
}

/** Loose email check: a quiet hint, never a blocker. */
export function isEmailish(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

