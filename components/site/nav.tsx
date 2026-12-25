"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";

const LINKS = [
  { label: "Templates", href: "/templates" },
  { label: "Resume", href: "/build/resume" },
  { label: "Biodata", href: "/build/biodata" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Contact", href: "/contact" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-background focus:p-2"
      >
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-5 sm:px-8"
      >
        <Link href="/" aria-label="Marque home">
          <Logo />
        </Link>
        <ul className="hidden items-center gap-7 md:flex">
          {LINKS.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="text-[15px] text-muted hover:text-foreground aria-[current]:text-foreground"
              >
                {label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/documents"
              className="rounded-md border border-[#b9c0cf] px-3.5 py-2 text-[15px] font-medium hover:border-foreground"
            >
              My documents
            </Link>
          </li>
        </ul>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center md:hidden"
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </nav>
      {open && (
        <ul
          id="mobile-menu"
          className="border-t border-border-subtle px-5 py-3 md:hidden"
        >
          {[...LINKS, { label: "My documents", href: "/documents" }].map(
            ({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-lg"
                >
                  {label}
                </Link>
              </li>
            )
          )}
        </ul>
      )}
    </header>
  );
}
