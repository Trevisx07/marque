/**
 * Design options shared by both document types. They live in each
 * document's `meta` and are all optional: an unset option means "use the
 * template's own choice", so older saved documents keep working.
 */
export type FontId =
  | "inter"
  | "plex"
  | "anek"
  | "source"
  | "garamond"
  | "stix"
  | "instrument";
export type Density = "compact" | "normal" | "relaxed";

export interface DesignOptions {
  accent?: string;
  font?: FontId;
  density?: Density;
}

/** Indian scripts follow every stack so names and labels never fall back. */
const INDIC = "var(--f-devanagari), var(--f-gujarati)";

export const FONT_STACK: Record<FontId, string> = {
  inter: `var(--f-inter), ${INDIC}, Arial, sans-serif`,
  plex: `var(--f-plex), ${INDIC}, Arial, sans-serif`,
  anek: `var(--f-anek), ${INDIC}, Arial, sans-serif`,
  source: `var(--f-source-serif), ${INDIC}, Georgia, serif`,
  garamond: `var(--f-garamond), ${INDIC}, Georgia, serif`,
  stix: `var(--f-stix), ${INDIC}, "Times New Roman", serif`,
  instrument: `var(--f-instrument), ${INDIC}, Georgia, serif`,
};

export const FONT_CHOICES: { id: FontId; label: string }[] = [
  { id: "inter", label: "Inter" },
  { id: "plex", label: "IBM Plex Sans" },
  { id: "anek", label: "Anek" },
  { id: "source", label: "Source Serif" },
  { id: "garamond", label: "Garamond" },
  { id: "stix", label: "STIX (LaTeX style)" },
];

/** Garamond draws small on the body, so it needs a nudge to match. */
export const FONT_SCALE: Partial<Record<FontId, number>> = {
  garamond: 1.12,
  anek: 1.06,
};

export const DENSITY: Record<Density, { type: number; space: number }> = {
  compact: { type: 0.94, space: 0.74 },
  normal: { type: 1, space: 1 },
  relaxed: { type: 1.05, space: 1.24 },
};

export const RESUME_COLORS = [
  "#1f2937",
  "#2440d8",
  "#0f6b5c",
  "#8a1c3b",
  "#a14a12",
  "#5b3a91",
  "#0b6fa4",
];

export const BIODATA_COLORS = [
  "#8e1b34",
  "#b4531a",
  "#a07414",
  "#0e5f4f",
  "#1d3b72",
  "#6b2a63",
  "#33363f",
];

/** Mix a hex colour toward white (amount 0 to 1). */
export function tint(hex: string, amount: number): string {
  return `color-mix(in srgb, ${hex} ${Math.round((1 - amount) * 100)}%, white)`;
}

/** Mix a hex colour toward black (amount 0 to 1). */
export function shade(hex: string, amount: number): string {
  return `color-mix(in srgb, ${hex} ${Math.round((1 - amount) * 100)}%, black)`;
}
