import type { Metadata } from "next";
import { TextPage } from "@/components/site/page-shell";
import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL, mailto } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email Marque about pricing, custom templates or a problem.",
  alternates: { canonical: "/contact" },
};

const REASONS = [
  {
    title: "Pro plan or more saved documents",
    text: "Say roughly how many documents you need, and I'll reply with a price.",
    subject: "Marque Pro",
  },
  {
    title: "A template made for you",
    text: "For a college, company or marriage bureau. Attach an example if you have one.",
    subject: "Custom template",
  },
  {
    title: "Something isn't working",
    text: "Say what you were doing, and which phone or browser you use.",
    subject: "Problem with Marque",
  },
];

export default function ContactPage() {
  return (
    <TextPage
      title="Contact me"
      intro="Email is the best way to reach me, for pricing, custom work or help."
    >
      <p className="!text-foreground">
        <a
          href={mailto("Hello Marque")}
          className="break-all font-display text-2xl font-semibold"
        >
          {CONTACT_EMAIL}
        </a>
      </p>
      <div className="mt-10 border-t border-border-subtle">
        {REASONS.map(({ title, text, subject }) => (
          <div
            key={subject}
            className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle py-6"
          >
            <div className="max-w-sm">
              <h2 className="!mt-0">{title}</h2>
              <p className="!mt-1">{text}</p>
            </div>
            <Button
              href={mailto(subject)}
              variant="secondary"
              className="!text-foreground !no-underline"
            >
              Write email
            </Button>
          </div>
        ))}
      </div>
    </TextPage>
  );
}
