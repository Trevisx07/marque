import type { Metadata } from "next";
import { ResetClient } from "./reset-client";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return <ResetClient />;
}
