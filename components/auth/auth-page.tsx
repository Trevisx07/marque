import Link from "next/link";
import { Logo } from "@/components/ui/logo";

/** Frame for the sign-in and reset pages. */
export function AuthPage({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4 py-10">
      <Link href="/" aria-label="Marque home">
        <Logo />
      </Link>
      <div className="mt-8 w-full max-w-[420px] rounded-lg border border-border-subtle bg-background p-6 sm:p-8">
        <h1 className="font-display text-3xl font-semibold leading-tight">
          {title}
        </h1>
        <p className="mb-6 mt-2 text-[15px] leading-relaxed text-muted">
          {text}
        </p>
        {children}
      </div>
    </main>
  );
}
