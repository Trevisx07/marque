import type { Metadata } from "next";
import { TextPage } from "@/components/site/page-shell";
import { CONTACT_EMAIL, mailto } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms for using Marque.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <TextPage
      title="Terms"
      intro="Using Marque means you agree to the points below."
    >
      <h2>Your documents are yours</h2>
      <p>
        You own what you write and the PDFs you make. You can use them
        anywhere, including for paid work, without crediting Marque.
      </p>
      <h2>Be truthful</h2>
      <p>
        You are responsible for what your documents say. Don&apos;t use Marque
        to impersonate someone or to publish another person&apos;s details
        without their agreement.
      </p>
      <h2>Don&apos;t misuse the service</h2>
      <p>
        Don&apos;t try to open other people&apos;s documents, overload the
        site, or resell the templates as your own product.
      </p>
      <h2>What we can&apos;t promise</h2>
      <p>
        We work to keep Marque running and your saved documents safe, but it
        is provided as it is. We can&apos;t promise an interview, a match, or
        that the site will never be down. Keep a copy of any PDF that matters
        to you.
      </p>
      <h2>Paid work</h2>
      <p>
        Pro plans and custom templates are agreed by email, with the price
        confirmed before any work starts.
      </p>
      <h2>Questions</h2>
      <p>
        Email <a href={mailto("Marque terms")}>{CONTACT_EMAIL}</a>.
      </p>
    </TextPage>
  );
}
