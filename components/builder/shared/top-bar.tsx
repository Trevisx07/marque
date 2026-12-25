"use client";

import Link from "next/link";
import { FileDown } from "lucide-react";
import { LogoMark } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import type { SaveStatus } from "@/lib/store/save-status";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<SaveStatus, string> = {
  idle: "",
  saving: "Saving…",
  saved: "Saved in this browser",
  error: "Not saved: browser storage is full",
};

export function TopBar({
  title,
  placeholder,
  status,
  onTitleChange,
  onDownload,
  account,
}: {
  title: string;
  placeholder: string;
  status: SaveStatus;
  onTitleChange: (title: string) => void;
  onDownload: () => void;
  account: React.ReactNode;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-background px-3 sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Link
          href="/"
          aria-label="Marque home"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded hover:bg-surface"
        >
          <LogoMark className="h-6 w-6" />
        </Link>
        <input
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          onFocus={(e) => e.target.select()}
          placeholder={placeholder}
          aria-label="Document title"
          spellCheck={false}
          className="w-full min-w-0 max-w-64 truncate rounded px-2 py-1.5 text-sm font-medium hover:bg-surface focus:bg-surface"
        />
        <span
          aria-live="polite"
          className={cn(
            "hidden shrink-0 text-[13px] lg:block",
            status === "error" ? "text-danger" : "text-muted"
          )}
        >
          {STATUS_LABEL[status]}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {account}
        <Button size="sm" onClick={onDownload} title="Ctrl+P also works">
          <FileDown className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Download PDF</span>
          <span className="sm:hidden">PDF</span>
        </Button>
      </div>
    </header>
  );
}
