import type { Metadata } from "next";
import { BiodataPrint } from "@/components/builder/biodata-builder";

export const metadata: Metadata = {
  title: "Print biodata",
  robots: { index: false },
};

export default function PrintBiodataPage() {
  return <BiodataPrint />;
}
