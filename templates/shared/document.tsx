"use client";

import { createContext, useContext } from "react";
import { A4_HEIGHT, A4_WIDTH } from "@/lib/doc/paginate";

interface DocumentContextValue {
  /** How many sheets the document currently fills. */
  pages: number;
  /** Real links in the preview and PDF, plain text inside thumbnails. */
  links: boolean;
}

export const DocumentContext = createContext<DocumentContextValue>({
  pages: 1,
  links: false,
});

export const useDocument = () => useContext(DocumentContext);

/** Unbreakable piece of a document. See lib/doc/paginate.ts. */
export function Block({ children }: { children: React.ReactNode }) {
  return <div data-block="">{children}</div>;
}

/** Email, phone or web link that stays clickable in the exported PDF. */
export function DocLink({
  value,
  children,
  style,
}: {
  value: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}) {
  const { links } = useDocument();
  const text = value.trim();
  const label = children ?? text;
  if (!links) return <span style={style}>{label}</span>;

  let href = "";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) href = `mailto:${text}`;
  else if (/^https?:\/\//i.test(text)) href = text;
  else if (/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(text)) href = `https://${text}`;
  if (!href) return <span style={style}>{label}</span>;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      style={{ color: "inherit", ...style }}
    >
      {label}
    </a>
  );
}

/** Repeats page furniture (frames, sidebars) once per sheet. */
export function PerPage({
  children,
}: {
  children: (page: number) => React.ReactNode;
}) {
  const { pages } = useDocument();
  return (
    <>
      {Array.from({ length: pages }, (_, page) => (
        <div
          key={page}
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            top: page * A4_HEIGHT,
            width: A4_WIDTH,
            height: A4_HEIGHT,
            pointerEvents: "none",
          }}
        >
          {children(page)}
        </div>
      ))}
    </>
  );
}

export const documentHeight = (pages: number) => pages * A4_HEIGHT;
