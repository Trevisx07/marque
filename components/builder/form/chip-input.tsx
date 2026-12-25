"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";

/**
 * Tag input: type, Enter (or comma) adds, × removes.
 * Duplicates are silently ignored (case-insensitive).
 */
export function ChipInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");

  const add = () => {
    const next = draft.trim().replace(/,+$/, "");
    setDraft("");
    if (!next) return;
    if (value.some((v) => v.toLowerCase() === next.toLowerCase())) return;
    onChange([...value, next]);
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="text-[13px] mb-1.5 block text-muted"
      >
        {label}
      </label>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-2 py-1.5 transition-[border-color,box-shadow] duration-150 focus-within:border-[color:var(--accent)] focus-within:shadow-[0_0_0_3px_var(--accent-soft)]">
        {value.map((chip) => (
          <span
            key={chip}
            className="flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface py-1 pl-3 pr-1.5 text-xs text-foreground/90"
          >
            {chip}
            <button
              type="button"
              aria-label={`Remove ${chip}`}
              onClick={() => onChange(value.filter((v) => v !== chip))}
              className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              <X className="h-3 w-3" aria-hidden />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            } else if (e.key === "Backspace" && draft === "" && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={add}
          placeholder={value.length === 0 ? placeholder : undefined}
          spellCheck={false}
          className="h-7 min-w-32 flex-1 bg-transparent px-1 text-sm text-foreground placeholder:text-muted/65 focus:outline-none"
        />
      </div>
    </div>
  );
}
