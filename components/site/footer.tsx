import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { CONTACT_EMAIL, mailto } from "@/lib/site";

const GROUPS = [
  {
    title: "Make",
    links: [
      { label: "Resume builder", href: "/build/resume" },
      { label: "Biodata maker", href: "/build/biodata" },
      { label: "All templates", href: "/templates" },
      { label: "My documents", href: "/documents" },
    ],
  },
  {
    title: "Marque",
    links: [
      { label: "Pricing", href: "/#pricing" },
      { label: "Questions", href: "/#questions" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-surface">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-muted">
            Resumes for work and biodata for marriage, made in your browser.
          </p>
          <a
            href={mailto("Hello Marque")}
            className="mt-4 inline-block text-[15px] text-accent underline underline-offset-4"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
        {GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-[15px] font-semibold">{group.title}</h2>
            <ul className="mt-3 space-y-2.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[15px] text-muted hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mx-auto max-w-[1320px] px-5 pb-8 text-sm text-muted sm:px-8">
        © {new Date().getFullYear()} Marque. Made in India.
      </p>
    </footer>
  );
}
