"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/* Form controls for both builders. Colours come from ACCENT_VARS. */

export const inputClass =
  "h-10 w-full rounded-md border border-[#b9c0cf] bg-background px-3 text-sm text-foreground placeholder:text-muted/65 focus:border-[color:var(--accent)] focus:outline-2 focus:outline-offset-0 focus:outline-[color:var(--accent-soft)] disabled:cursor-not-allowed disabled:opacity-50";

export function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-[13px] font-medium text-foreground"
    >
      {children}
    </label>
  );
}

export function FieldError({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p role="alert" className="mt-1.5 text-[13px] text-danger">
      {error}
    </p>
  );
}

export function TextField({
  label,
  value,
  onChange,
  error,
  className,
  ...input
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  className?: string;
} & Pick<
  React.InputHTMLAttributes<HTMLInputElement>,
  | "type"
  | "placeholder"
  | "disabled"
  | "required"
  | "minLength"
  | "autoComplete"
>) {
  const id = useId();
  return (
    <div className={cn("min-w-0", className)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        spellCheck={false}
        className={inputClass}
        {...input}
      />
      <FieldError error={error} />
    </div>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  error,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  error?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("min-w-0", className)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <textarea
        id={id}
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(inputClass, "h-auto resize-y py-2 leading-relaxed")}
      />
      <FieldError error={error} />
    </div>
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
  className,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ accentColor: "var(--accent)" }}
        className="h-4 w-4 cursor-pointer rounded border-border-subtle bg-surface"
      />
      <label
        htmlFor={id}
        className="cursor-pointer select-none text-sm text-muted"
      >
        {label}
      </label>
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Choose",
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("min-w-0", className)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputClass, "appearance-none pr-8", !value && "text-muted")}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
        />
      </div>
    </div>
  );
}

/**
 * Small segmented control for enum-ish fields (Manglik, family type…).
 * Clicking the active option clears the value, since nothing is required.
 */
export function SegmentedField({
  label,
  value,
  onChange,
  options,
  hint,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <FieldLabel>{label}</FieldLabel>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? "" : option.value)}
              className={cn(
                "h-9 cursor-pointer rounded-md border px-3 text-[13px]",
                active
                  ? "border-[color:var(--accent)] bg-[var(--accent-soft)] text-foreground"
                  : "border-border-subtle text-muted hover:border-muted hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {hint && (
        <p className="mt-1.5 text-[13px] text-muted">{hint}</p>
      )}
    </div>
  );
}
