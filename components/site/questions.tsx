import { Plus } from "lucide-react";
import { BIODATA_COUNT, RESUME_COUNT, mailto } from "@/lib/site";

const QUESTIONS = [
  {
    q: "Is it really free?",
    a: `Yes. All ${RESUME_COUNT} resume and ${BIODATA_COUNT} biodata templates and PDF downloads are free, with no watermark. A free account also saves 2 documents online. For more than that, contact me.`,
  },
  {
    q: "Will my resume get through an applicant tracking system?",
    a: "The PDF contains real text, not a picture, so software can read it. For online portals, pick a template marked ATS friendly: these use one column and plain headings. No tool can promise how a particular company's system will score you.",
  },
  {
    q: "What is a marriage biodata?",
    a: "A one or two page introduction that Indian families share when looking for a match. It usually covers personal details, education and work, family, and sometimes horoscope details. Every field is optional, and empty ones never print.",
  },
  {
    q: "Can I change the template later?",
    a: "Any time. Your content stays the same, and only the design changes.",
  },
  {
    q: "Who can see what I write?",
    a: "Your draft stays in your browser. If you create an account and sign in, it is also saved to your account so you can open it on another device. Nobody else can open it.",
  },
  {
    q: "How do I get the PDF?",
    a: "Press Download PDF. Your browser's print window opens, where you choose Save as PDF. The pages match the preview.",
  },
];

export function Questions() {
  return (
    <section id="questions" className="border-t border-border-subtle">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.7fr] lg:py-28">
        <div>
          <h2 className="type-title">Questions</h2>
          <p className="mt-4 text-lg text-muted">
            Something else?{" "}
            <a
              href={mailto("Question about Marque")}
              className="text-accent underline underline-offset-4"
            >
              Email me
            </a>
            .
          </p>
        </div>
        <div className="border-t border-border-subtle">
          {QUESTIONS.map(({ q, a }) => (
            <details key={q} className="group border-b border-border-subtle">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <Plus
                  className="h-5 w-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
