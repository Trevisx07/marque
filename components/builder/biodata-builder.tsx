"use client";

import { DocumentBuilder } from "./shared/document-builder";
import { DocumentPrint } from "./shared/document-print";
import { BIODATA_CONFIG } from "./biodata-config";

export const BiodataBuilder = () => <DocumentBuilder config={BIODATA_CONFIG} />;
export const BiodataPrint = () => <DocumentPrint config={BIODATA_CONFIG} />;
