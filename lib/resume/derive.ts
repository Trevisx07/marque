import type {
  EducationItem,
  ExperienceItem,
  CustomSection,
  ProjectItem,
} from "@/lib/resume/types";

/**
 * Empty-state intelligence: a section (or list entry) with no real content
 * simply doesn't render in the preview.
 */

export function visibleBullets(bullets: string[]): string[] {
  return bullets.map((b) => b.trim()).filter(Boolean);
}

export function hasExperienceContent(item: ExperienceItem): boolean {
  return Boolean(
    item.role.trim() ||
      item.company.trim() ||
      item.location.trim() ||
      item.startDate ||
      item.endDate ||
      visibleBullets(item.bullets).length
  );
}

export function hasEducationContent(item: EducationItem): boolean {
  return Boolean(
    item.degree.trim() ||
      item.institution.trim() ||
      item.location.trim() ||
      item.startDate ||
      item.endDate ||
      item.score.trim()
  );
}

export function hasProjectContent(item: ProjectItem): boolean {
  return Boolean(
    item.name.trim() ||
      item.link.trim() ||
      item.description.trim() ||
      visibleBullets(item.bullets).length
  );
}

export function hasCustomContent(section: CustomSection): boolean {
  return visibleBullets(section.items).length > 0;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "2024-05" → "May 2024". Anything unparseable passes through untouched. */
export function formatMonth(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : value;
}

export function formatRange(
  start: string,
  end: string,
  current: boolean
): string {
  const from = formatMonth(start);
  const to = current ? "Present" : formatMonth(end);
  if (!from && !to) return "";
  if (from && to) return `${from} - ${to}`;
  return from || to;
}

/** Loose format checks: quiet hints, never blockers. */
export function isEmailish(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function isUrlish(value: string): boolean {
  return /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/?#].*)?$/i.test(value.trim());
}
