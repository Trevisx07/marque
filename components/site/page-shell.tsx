import { Footer } from "./footer";
import { Nav } from "./nav";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}

/** Contact, privacy and terms: a title and readable text. */
export function TextPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <PageShell>
      <article className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24">
        <h1 className="type-title">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          {intro}
        </p>
        <div className="prose-page mt-6 max-w-2xl">{children}</div>
      </article>
    </PageShell>
  );
}
