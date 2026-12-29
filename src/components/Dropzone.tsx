"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ClipboardPaste, FileImage, Lock, Sparkles, UploadCloud } from "lucide-react";

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  onUseSample: () => void;
}

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,image/bmp,image/gif";

export function Dropzone({ onFileSelect, onUseSample }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File | undefined | null) => {
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        setError("Please select a valid image file (JPEG, PNG, WebP, BMP, or GIF).");
        return;
      }
      if (file.size > 40 * 1024 * 1024) {
        setError("Image is larger than 40 MB. Please choose a smaller file.");
        return;
      }
      setError(null);
      onFileSelect(file);
    },
    [onFileSelect]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            handleFile(file);
            return;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFile]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all duration-150 sm:px-10 sm:py-16 ${
          isDragging
            ? "border-[#ff7a59] bg-[#ff7a59]/10 dark:border-[#ff7a59] dark:bg-[#23452f]/70"
            : "border-[#23452f]/25 bg-[#fffcf5] hover:border-[#ff7a59] hover:bg-[#fffcf5] dark:border-[#365f44] dark:bg-[#172c1e] dark:hover:border-[#ff7a59] dark:hover:bg-[#1b3624]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
          className="hidden"
        />

        <div
          className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-150 ${
            isDragging
              ? "scale-105 bg-[#ff7a59] text-[#fffcf5]"
              : "bg-[#23452f] text-[#f5eddc] group-hover:scale-105 dark:bg-[#23452f] dark:text-[#ff7a59]"
          }`}
        >
          <UploadCloud className="h-8 w-8" />
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-[#23452f] dark:text-[#f5eddc]">
          Drop your photo, signature, or document here
        </h2>
        <p className="mt-2 max-w-md text-sm text-[#23452f]/75 dark:text-[#f5eddc]/70">
          Click to browse files, drag &amp; drop, or press{" "}
          <kbd className="rounded border border-[#d9cbb0] bg-[#ebe1cc] px-1.5 py-0.5 font-mono text-xs font-medium text-[#23452f] dark:border-[#2e523b] dark:bg-[#23452f] dark:text-[#f5eddc]">
            Ctrl+V
          </kbd>{" "}
          to paste from clipboard.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-lg bg-[#ff7a59] px-5 py-2.5 text-sm font-semibold text-[#102016] shadow-sm transition group-hover:bg-[#ee6341] group-hover:text-white">
            <FileImage className="h-4 w-4" />
            Choose Image
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUseSample();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#23452f]/25 bg-[#f5eddc] px-4 py-2.5 text-sm font-medium text-[#23452f] transition hover:bg-[#ebe1cc] dark:border-[#365f44] dark:bg-[#23452f] dark:text-[#f5eddc] dark:hover:bg-[#2c573c]"
          >
            <Sparkles className="h-4 w-4 text-[#ff7a59]" />
            Try Sample Portrait
          </button>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#23452f]/70 dark:text-[#f5eddc]/65">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-[#23452f] dark:text-[#ff7a59]" />
            100% browser-side — zero uploads
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ClipboardPaste className="h-3.5 w-3.5 text-[#23452f]/60 dark:text-[#f5eddc]/60" />
            JPEG, PNG, WebP, BMP, GIF
          </span>
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-[#ff7a59]/15 px-3 py-2 text-xs font-medium text-[#9f341b] dark:text-[#ffb19d]">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}