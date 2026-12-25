"use client";

import { ChevronUp, ChevronDown, Copy, Trash2 } from "lucide-react";

function ControlButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-surface hover:text-foreground disabled:pointer-events-none disabled:opacity-25"
    >
      {children}
    </button>
  );
}

/** Reorder / duplicate / remove, shared by all repeatable list items. */
export function ItemControls({
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onRemove,
  canMoveUp,
  canMoveDown,
}: {
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate?: () => void;
  onRemove: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <ControlButton label="Move up" onClick={onMoveUp} disabled={!canMoveUp}>
        <ChevronUp className="h-3.5 w-3.5" aria-hidden />
      </ControlButton>
      <ControlButton
        label="Move down"
        onClick={onMoveDown}
        disabled={!canMoveDown}
      >
        <ChevronDown className="h-3.5 w-3.5" aria-hidden />
      </ControlButton>
      {onDuplicate && (
        <ControlButton label="Duplicate" onClick={onDuplicate}>
          <Copy className="h-3.5 w-3.5" aria-hidden />
        </ControlButton>
      )}
      <ControlButton label="Remove" onClick={onRemove}>
        <Trash2 className="h-3.5 w-3.5" aria-hidden />
      </ControlButton>
    </div>
  );
}
