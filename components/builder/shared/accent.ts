import type { CSSProperties } from "react";
import type { DocKind } from "@/lib/doc/kinds";

/**
 * Each builder has its own colour. Set these variables on a wrapper and
 * every shared control inside picks them up.
 */
export const ACCENT_VARS: Record<DocKind, CSSProperties> = {
  resume: {
    "--accent": "var(--color-accent)",
    "--accent-strong": "var(--color-accent-strong)",
    "--accent-soft": "var(--color-accent-soft)",
  } as CSSProperties,
  biodata: {
    "--accent": "var(--color-kumkum)",
    "--accent-strong": "var(--color-kumkum-strong)",
    "--accent-soft": "var(--color-kumkum-soft)",
  } as CSSProperties,
};
