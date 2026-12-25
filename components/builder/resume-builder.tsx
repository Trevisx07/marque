"use client";

import { DocumentBuilder } from "./shared/document-builder";
import { DocumentPrint } from "./shared/document-print";
import { RESUME_CONFIG } from "./resume-config";

export const ResumeBuilder = () => <DocumentBuilder config={RESUME_CONFIG} />;
export const ResumePrint = () => <DocumentPrint config={RESUME_CONFIG} />;
