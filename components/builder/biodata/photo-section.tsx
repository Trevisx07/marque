"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { useBiodataStore, useBiodataSaveStatus } from "@/lib/store/biodata";
import type { PhotoPosition } from "@/lib/biodata/types";
import { FormSection } from "@/components/builder/form/form-section";
import { SegmentedField, FieldError } from "@/components/builder/form/field";
import { cn } from "@/lib/utils";

const MAX_FILE_MB = 8;
const MAX_DIMENSION = 900;
const JPEG_QUALITY = 0.82;

/** Downscale + re-encode so the base64 stays well within localStorage. */
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const ratio = Math.min(
          1,
          MAX_DIMENSION / Math.max(img.width, img.height)
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");
        // JPEG has no transparency, which would turn black
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
      } catch (err) {
        reject(err instanceof Error ? err : new Error("Compression failed"));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image"));
    };
    img.src = url;
  });
}

export function PhotoSection() {
  const photo = useBiodataStore((s) => s.data.photo);
  const setSection = useBiodataStore((s) => s.setSection);
  const saveStatus = useBiodataSaveStatus((s) => s.status);

  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string>();

  // A photo is by far the largest thing stored, so a full browser shows here
  const quotaError =
    saveStatus === "error" && photo.dataUrl
      ? "This photo is too large for browser storage. Use a smaller one or remove it."
      : undefined;

  const accept = async (file: File | undefined) => {
    setError(undefined);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("That doesn't look like an image");
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`Please pick an image under ${MAX_FILE_MB} MB`);
      return;
    }
    try {
      const dataUrl = await compressImage(file);
      setSection("photo", { dataUrl });
    } catch {
      setError("That image couldn't be read. Try a JPG or PNG.");
    }
  };

  return (
    <FormSection title="Photo" id="photo">
      {photo.dataUrl ? (
        <div className="flex items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.dataUrl}
            alt="Uploaded biodata photo"
            className="h-36 w-28 shrink-0 rounded-lg border border-border-subtle object-cover"
            style={{ objectPosition: photo.position }}
          />
          <div className="min-w-0 flex-1 space-y-4">
            <SegmentedField
              label="Framing"
              value={photo.position}
              onChange={(v) =>
                setSection("photo", {
                  position: (v || "center") as PhotoPosition,
                })
              }
              options={[
                { value: "top", label: "Top" },
                { value: "center", label: "Center" },
                { value: "bottom", label: "Bottom" },
              ]}
              hint="How the photo sits inside its frame on the document."
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="cursor-pointer rounded-lg border border-border-subtle px-3.5 py-2 text-sm text-foreground/85 transition-colors duration-150 hover:border-border-subtle"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => setSection("photo", { dataUrl: "" })}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-danger/30 px-3.5 py-2 text-sm text-danger transition-colors duration-150 hover:bg-danger/10"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                Remove photo
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void accept(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex w-full cursor-pointer flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-10 transition-colors duration-150",
            dragging
              ? "border-[color:var(--accent)] bg-[var(--accent-soft)]"
              : "border-border-subtle hover:border-[color:var(--accent)]"
          )}
        >
          <ImagePlus className="h-6 w-6 text-muted" aria-hidden />
          <span className="text-sm text-muted">
            Drop a photo here, or click to choose
          </span>
          <span className="text-[13px] text-muted">
            Optional. JPG or PNG, up to 8 MB.
          </span>
        </button>
      )}

      <FieldError error={quotaError ?? error} />

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        aria-label="Upload photo"
        className="hidden"
        onChange={(e) => {
          void accept(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </FormSection>
  );
}
