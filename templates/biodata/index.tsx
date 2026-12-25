"use client";

import { memo } from "react";
import { BiodataDocument } from "./engine";
import { BIODATA_SPECS } from "./specs";
import type {
  BiodataSpec,
  BiodataTemplate,
  BiodataTemplateProps,
} from "./types";

function createTemplate(spec: BiodataSpec): BiodataTemplate {
  const component = memo(function BiodataTemplateView({
    data,
  }: BiodataTemplateProps) {
    return <BiodataDocument spec={spec} data={data} />;
  });
  return { ...spec, component };
}

export const BIODATA_TEMPLATES: BiodataTemplate[] =
  BIODATA_SPECS.map(createTemplate);

export function getBiodataTemplate(id: string): BiodataTemplate {
  return BIODATA_TEMPLATES.find((t) => t.id === id) ?? BIODATA_TEMPLATES[0];
}
