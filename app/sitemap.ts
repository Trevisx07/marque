import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { BIODATA_SPECS } from "@/templates/biodata/specs";
import { RESUME_SPECS } from "@/templates/resume/specs";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/templates",
    "/build/resume",
    "/build/biodata",
    ...[...RESUME_SPECS, ...BIODATA_SPECS].map(({ id }) => `/templates/${id}`),
    "/contact",
    "/privacy",
    "/terms",
  ].map((path) => ({ url: `${SITE_URL}${path}` }));
}
