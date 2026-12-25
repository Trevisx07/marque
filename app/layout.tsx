import type { Metadata, Viewport } from "next";
import { AuthMigration } from "@/components/auth/auth-migration";
import { fontVariables } from "@/lib/fonts";
import { SITE_URL, TEMPLATE_COUNT } from "@/lib/site";
import "./globals.css";

const title = "Marque: resume and marriage biodata maker";
const description = `Make a resume for work or a biodata for marriage. ${TEMPLATE_COUNT} templates, live A4 preview, labels in English, Hindi and Gujarati, free PDF download.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | Marque" },
  description,
  openGraph: {
    type: "website",
    siteName: "Marque",
    title,
    description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <AuthMigration />
        {children}
      </body>
    </html>
  );
}
