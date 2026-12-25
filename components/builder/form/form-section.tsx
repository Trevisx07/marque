"use client";

export function FormSection({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id ? `sec-${id}` : undefined}
      aria-label={title}
      className="scroll-mt-12 border-b border-border-subtle px-5 py-7 sm:px-6"
    >
      <h2 className="mb-5 text-[17px] font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** "Add another" button under every repeatable list. */
export function AddItemButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-11 w-full cursor-pointer rounded-md border border-dashed border-[#b9c0cf] text-sm font-medium text-[color:var(--accent)] hover:border-[color:var(--accent)] hover:bg-[var(--accent-soft)]"
    >
      {label}
    </button>
  );
}
