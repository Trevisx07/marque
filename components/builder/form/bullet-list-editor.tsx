"use client";

import { useEffect, useRef } from "react";

/**
 * Multiline bullet editor: Enter inserts a bullet below and focuses it,
 * Backspace on an empty bullet removes it and focuses the previous one.
 */
export function BulletListEditor({
  bullets,
  onChange,
  placeholder,
  label = "Highlights",
}: {
  bullets: string[];
  onChange: (bullets: string[]) => void;
  placeholder?: string;
  label?: string;
}) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const pendingFocus = useRef<number | null>(null);

  useEffect(() => {
    if (pendingFocus.current !== null) {
      inputRefs.current[pendingFocus.current]?.focus();
      pendingFocus.current = null;
    }
  });

  const update = (index: number, value: string) =>
    onChange(bullets.map((b, i) => (i === index ? value : b)));

  const insertAfter = (index: number) => {
    const next = [...bullets];
    next.splice(index + 1, 0, "");
    pendingFocus.current = index + 1;
    onChange(next);
  };

  const remove = (index: number) => {
    pendingFocus.current = Math.max(0, index - 1);
    onChange(bullets.filter((_, i) => i !== index));
  };

  return (
    <div>
      <span className="text-[13px] mb-1.5 block text-muted">
        {label} (press Enter for a new point)
      </span>
      <div className="space-y-1">
        {bullets.map((bullet, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <span aria-hidden className="select-none text-muted">
              •
            </span>
            <input
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              value={bullet}
              onChange={(e) => update(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  insertAfter(i);
                } else if (e.key === "Backspace" && bullet === "") {
                  e.preventDefault();
                  remove(i);
                }
              }}
              placeholder={i === 0 ? placeholder : undefined}
              aria-label={`${label} ${i + 1}`}
              spellCheck={false}
              className="w-full border-0 border-b border-border-subtle bg-transparent px-0 py-1.5 text-sm text-foreground placeholder:text-muted/65 transition-colors duration-150 focus:border-[color:var(--accent)] focus:outline-none"
            />
          </div>
        ))}
      </div>
      {bullets.length === 0 && (
        <button
          type="button"
          onClick={() => {
            pendingFocus.current = 0;
            onChange([""]);
          }}
          className="cursor-pointer text-sm text-muted transition-colors hover:text-foreground"
        >
          + Add point
        </button>
      )}
    </div>
  );
}
