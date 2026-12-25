import { BIODATA_SPECS } from "@/templates/biodata/specs";
import { RESUME_SPECS } from "@/templates/resume/specs";

/** Set NEXT_PUBLIC_SITE_URL to the live domain when deploying. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export const CONTACT_EMAIL = "hetkumarpatel07@gmail.com";

export const mailto = (subject: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;

export const RESUME_COUNT = RESUME_SPECS.length;
export const BIODATA_COUNT = BIODATA_SPECS.length;
export const TEMPLATE_COUNT = RESUME_COUNT + BIODATA_COUNT;
