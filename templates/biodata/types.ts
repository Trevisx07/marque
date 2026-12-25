import type { ComponentType } from "react";
import type { BiodataData } from "@/lib/biodata/types";
import type { FontId } from "@/lib/doc/design";

export interface BiodataTemplateProps {
  data: BiodataData;
}

export type BiodataCategory = "Traditional" | "Floral" | "Modern" | "Simple";

/**
 * A biodata template is data: paper, colours, a frame and a layout. To add
 * one, add an entry to specs.ts.
 */
export interface BiodataSpec {
  id: string;
  name: string;
  tag: string;
  blurb: string;
  category: BiodataCategory;
  /** Reserved for paid templates. */
  isPremium?: boolean;

  accent: string;
  /** Second colour for ornaments and rules. */
  metal: string;
  paper: string;
  /** Light text on a deep page made from the accent colour. */
  dark?: boolean;
  font: FontId;
  headFont: FontId;
  /** Type size multiplier, for layouts with room to spare. */
  size?: number;

  frame:
    | "none"
    | "double"
    | "mandala"
    | "arch"
    | "lattice"
    | "temple"
    | "patola"
    | "stitch"
    | "edge";
  header: "center" | "portrait" | "split" | "poster";
  layout: "classic" | "columns" | "sidebar" | "table";
  heading: "ornament" | "plain" | "filled" | "rule";
}

export interface BiodataTemplate extends BiodataSpec {
  component: ComponentType<BiodataTemplateProps>;
}
