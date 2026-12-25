import type { Metadata } from "next";
import { ResumePrint } from "@/components/builder/resume-builder";

export const metadata: Metadata = {
  title: "Print resume",
  robots: { index: false },
};

export default function PrintResumePage() {
  return <ResumePrint />;
}
