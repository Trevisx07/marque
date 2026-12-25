import type { Metadata } from "next";
import { ResumeBuilder } from "@/components/builder/resume-builder";

export const metadata: Metadata = {
  title: "Resume builder",
  description:
    "Write your resume and see the finished A4 page as you type. 16 templates, free PDF download.",
  alternates: { canonical: "/build/resume" },
};

export default function ResumeBuilderPage() {
  return <ResumeBuilder />;
}
