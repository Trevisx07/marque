import type { Metadata } from "next";
import { TextPage } from "@/components/site/page-shell";
import { CONTACT_EMAIL, mailto } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Marque stores, where it is kept and how to delete it.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <TextPage
      title="Privacy"
      intro="A resume or biodata holds personal details about you and your family. This page says exactly where they go."
    >
      <h2>Without an account</h2>
      <p>
        Everything you type, including a photo, is stored only in your
        browser. It is not sent to us. Clearing your browser data deletes it,
        and anyone using the same browser can open it, so clear it on a shared
        computer.
      </p>
      <h2>With an account</h2>
      <p>When you sign in, we store:</p>
      <ul>
        <li>Your email address, and your basic profile if you use Google.</li>
        <li>
          The documents you save, including any photo in them. When you sign
          in with a draft open, that draft is saved to your account.
        </li>
        <li>
          A small record of account events, such as a draft being moved into
          your account.
        </li>
      </ul>
      <p>
        Accounts and saved documents are hosted by Supabase. Access rules in
        the database let only you open your documents. We don&apos;t sell your
        details, show adverts or share your documents.
      </p>
      <h2>Cookies</h2>
      <p>
        We use cookies only to keep you signed in. There are no advertising or
        tracking cookies.
      </p>
      <h2>Deleting your details</h2>
      <p>
        You can delete any saved document from My documents. To delete your
        whole account, email{" "}
        <a href={mailto("Delete my account")}>{CONTACT_EMAIL}</a> from the
        address you signed up with.
      </p>
      <h2>Other people&apos;s details</h2>
      <p>
        A biodata often names parents, brothers and sisters. Please make sure
        they are happy for you to share their details.
      </p>
    </TextPage>
  );
}
