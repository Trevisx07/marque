import type { Metadata } from "next";
import { BiodataBuilder } from "@/components/builder/biodata-builder";

export const metadata: Metadata = {
  title: "Biodata builder",
  description:
    "Make a marriage biodata in English, Hindi or Gujarati and see the finished A4 page as you type.",
  alternates: { canonical: "/build/biodata" },
};

export default function BiodataBuilderPage() {
  return <BiodataBuilder />;
}
