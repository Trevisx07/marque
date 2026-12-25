import { cn } from "@/lib/utils";

/** Two sheets of paper that meet as an M: blue for work, red for family. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-7 w-7", className)} aria-hidden>
      <path d="M2 4.5 12 12v7.5H7V14l-1-.8v6.3H2z" fill="#2440d8" />
      <path d="M22 4.5 12 12v7.5h5V14l1-.8v6.3h4z" fill="#a3183f" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-display text-[1.45rem] font-bold leading-none tracking-tight">
        Marque
      </span>
    </span>
  );
}
