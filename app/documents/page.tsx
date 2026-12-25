import type { Metadata } from "next";
import { DocumentsClient } from "./documents-client";

export const metadata: Metadata = {
  title: "My Documents",
  description: "Your saved resumes and biodata.",
  robots: { index: false, follow: false },
};

export default function DocumentsPage() {
  return <DocumentsClient />;
}
