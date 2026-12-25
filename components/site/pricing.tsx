import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FREE_DOC_LIMIT } from "@/lib/billing/plans";
import { CONTACT_EMAIL, TEMPLATE_COUNT, mailto } from "@/lib/site";

const FREE = [
  `All ${TEMPLATE_COUNT} templates, with every colour and font`,
  "Unlimited PDF downloads, no watermark",
  "Drafts saved in your browser, no account needed",
  `${FREE_DOC_LIMIT} documents saved to your account`,
];

const PRO = [
  "More than 2 saved documents",
  "A template designed for you, your college or your bureau",
  "Help writing or formatting your resume or biodata",
];

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed">
          <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Pricing() {
  return (
    <section
      id="pricing"
      className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28"
    >
      <h2 className="type-title max-w-2xl">
        Free to use. Contact me for anything more.
      </h2>
      <div className="mt-12 grid lg:grid-cols-[1.25fr_1fr]">
        <div className="bg-accent-soft p-7 sm:p-10">
          <h3 className="font-display text-3xl font-bold">Free</h3>
          <p className="mt-2 text-muted">
            Everything you need to make and send a document.
          </p>
          <List items={FREE} />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/build/resume" variant="resume">
              Make a resume
            </Button>
            <Button href="/build/biodata" variant="biodata">
              Make a biodata
            </Button>
          </div>
        </div>
        <div className="border border-border-subtle p-7 sm:p-10">
          <h3 className="font-display text-3xl font-bold">Pro and custom</h3>
          <p className="mt-2 text-muted">
            Tell me what you need and I&apos;ll reply with a price.
          </p>
          <List items={PRO} />
          <Button
            href={mailto("Marque Pro")}
            variant="secondary"
            className="mt-8"
          >
            Contact me
          </Button>
          <p className="mt-3 break-all text-[15px] text-muted">
            {CONTACT_EMAIL}
          </p>
        </div>
      </div>
    </section>
  );
}
