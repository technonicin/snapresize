"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { ProcessResult } from "@/lib/imageProcessor";
import {
  DimensionUnit,
  OutputFormat,
  formatBytes,
  formatExtension,
  formatLabel,
  fromPixels,
} from "@/lib/presets";

interface PreviewPanelProps {
  originalUrl: string;
  originalBytes: number;
  originalWidth: number;
  originalHeight: number;
  result: ProcessResult | null;
  processing: boolean;
  format: OutputFormat;
  dpi: number;
  unit: DimensionUnit;
  targetMinKB?: number;
  targetMaxKB?: number;
  enableTargetSize: boolean;
  presetId: string;
  onReplaceImage: () => void;
}

export function PreviewPanel({
  originalUrl,
  originalBytes,
  originalWidth,
  originalHeight,
  result,
  processing,
  format,
  dpi,
  unit,
  targetMinKB,
  targetMaxKB,
  enableTargetSize,
  presetId,
  onReplaceImage,
}: PreviewPanelProps) {
  const [viewMode, setViewMode] = useState<"output" | "original">("output");
  const [copied, setCopied] = useState(false);

  const handleDownload = () => {
    if (!result) return;
    const ext = formatExtension(format);
    const filename = `${presetId || "snapresize"}-optimized.${ext}`;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopy = async () => {
    if (!result || format === "application/pdf") return;
    try {
      // Clipboard API reliably supports image/png
      const pngBlob =
        result.previewBlob.type === "image/png"
          ? result.previewBlob
          : await convertToPngBlob(result.previewUrl);
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": pngBlob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard write not supported in all browsers/contexts
    }
  };

  const outBytes = result?.bytes ?? 0;
  const savedPct =
    result && originalBytes > 0
      ? Math.round(((originalBytes - outBytes) / originalBytes) * 100)
      : 0;

  const sizeOk =
    result &&
    result.meetsMaxKB !== false &&
    result.meetsMinKB !== false;

  const cmW = result ? fromPixels(result.width, "cm", dpi) : 0;
  const cmH = result ? fromPixels(result.height, "cm", dpi) : 0;

  return (
    <div className="flex flex-col rounded-2xl border border-[#d9cbb0] bg-[#fffcf5] shadow-sm dark:border-[#2a4a35] dark:bg-[#172c1e]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#e2d6bc] px-4 py-3 dark:border-[#2a4a35]">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-[#ff7a59]" />
          <h3 className="text-sm font-semibold text-[#23452f] dark:text-[#f5eddc]">
            Output Preview
          </h3>
          {processing && (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#ff7a59]" />
          )}
        </div>

        <div className="flex rounded-lg bg-[#ebe1cc] p-0.5 text-xs font-medium dark:bg-[#112318]">
          <button
            type="button"
            onClick={() => setViewMode("output")}
            className={`rounded-md px-2.5 py-1 transition ${
              viewMode === "output"
                ? "bg-[#23452f] text-[#f5eddc] shadow-xs dark:bg-[#ff7a59] dark:text-[#102016]"
                : "text-[#23452f]/75 hover:text-[#23452f] dark:text-[#f5eddc]/70 dark:hover:text-[#f5eddc]"
            }`}
          >
            After
          </button>
          <button
            type="button"
            onClick={() => setViewMode("original")}
            className={`rounded-md px-2.5 py-1 transition ${
              viewMode === "original"
                ? "bg-[#23452f] text-[#f5eddc] shadow-xs dark:bg-[#ff7a59] dark:text-[#102016]"
                : "text-[#23452f]/75 hover:text-[#23452f] dark:text-[#f5eddc]/70 dark:hover:text-[#f5eddc]"
            }`}
          >
            Before
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="checkerboard relative flex min-h-[250px] items-center justify-center overflow-hidden p-5 sm:min-h-[280px]">
        {viewMode === "output" && result ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={result.previewUrl}
            alt="Optimized output preview"
            className="max-h-[260px] max-w-full rounded border border-[#23452f]/20 shadow-md dark:border-[#365f44]"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={originalUrl}
            alt="Original uploaded image"
            className="max-h-[260px] max-w-full rounded border border-[#23452f]/20 shadow-md dark:border-[#365f44]"
          />
        )}

        <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#23452f]/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#f5eddc] backdrop-blur-sm">
          {viewMode === "output"
            ? `${formatLabel(format)}${format === "application/pdf" ? " • ready" : ""}`
            : `Original • ${originalWidth}×${originalHeight}`}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="space-y-3 p-4">
        {/* Spec Status Banner */}
        {result && (
          <div
            className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs ${
              sizeOk
                ? "border border-[#23452f]/25 bg-[#23452f]/10 text-[#23452f] dark:border-[#4b8a60]/50 dark:bg-[#23452f]/75 dark:text-[#d5f0dd]"
                : "border border-[#ff7a59]/50 bg-[#ff7a59]/12 text-[#8a2c15] dark:border-[#ff7a59]/60 dark:bg-[#ff7a59]/15 dark:text-[#ffd0c2]"
            }`}
          >
            {sizeOk ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#23452f] dark:text-[#86d4a2]" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff7a59]" />
            )}
            <div className="space-y-1">
              <p className="font-semibold">
                {sizeOk
                  ? enableTargetSize && (targetMaxKB || targetMinKB)
                    ? "PASS — Meets file size target"
                    : "Ready to download"
                  : "Needs adjustment"}
              </p>
              {result.warnings.length > 0 && (
                <ul className="space-y-0.5 text-[11px] opacity-90">
                  {result.warnings.map((w, i) => (
                    <li key={i}>• {w}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Key metrics */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#e2d6bc] bg-[#f5eddc]/70 px-3 py-2 dark:border-[#2a4a35] dark:bg-[#112318]">
            <p className="text-[11px] font-medium text-[#23452f]/70 dark:text-[#f5eddc]/65">
              File Size
            </p>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-sm font-bold text-[#23452f] dark:text-[#f5eddc]">
                {result ? formatBytes(outBytes) : "—"}
              </span>
              {result && savedPct !== 0 && (
                <span
                  className={`font-mono text-[10px] font-semibold ${
                    savedPct > 0
                      ? "text-[#23452f] dark:text-[#86d4a2]"
                      : "text-[#23452f]/70 dark:text-[#f5eddc]/65"
                  }`}
                >
                  {savedPct > 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}
                </span>
              )}
            </div>
            <p className="font-mono text-[10px] text-[#23452f]/60 dark:text-[#f5eddc]/55">
              was {formatBytes(originalBytes)}
            </p>
          </div>

          <div className="rounded-xl border border-[#e2d6bc] bg-[#f5eddc]/70 px-3 py-2 dark:border-[#2a4a35] dark:bg-[#112318]">
            <p className="text-[11px] font-medium text-[#23452f]/70 dark:text-[#f5eddc]/65">
              Dimensions
            </p>
            <p className="mt-0.5 font-mono text-sm font-bold text-[#23452f] dark:text-[#f5eddc]">
              {result ? `${result.width}×${result.height} px` : "—"}
            </p>
            <p className="font-mono text-[10px] text-[#23452f]/60 dark:text-[#f5eddc]/55">
              {result ? `${cmW}×${cmH} cm @ ${dpi} DPI` : `Unit: ${unit}`}
            </p>
          </div>

          <div className="rounded-xl border border-[#e2d6bc] bg-[#f5eddc]/70 px-3 py-2 dark:border-[#2a4a35] dark:bg-[#112318]">
            <p className="text-[11px] font-medium text-[#23452f]/70 dark:text-[#f5eddc]/65">
              Format
            </p>
            <p className="mt-0.5 font-mono text-sm font-bold text-[#23452f] dark:text-[#f5eddc]">
              {formatLabel(format)}
            </p>
            <p className="font-mono text-[10px] text-[#23452f]/60 dark:text-[#f5eddc]/55">
              {format === "image/png"
                ? "Lossless + DPI"
                : result?.usedQuality != null
                ? `Quality ${result.usedQuality}%`
                : "Embedded DPI"}
            </p>
          </div>

          <div className="rounded-xl border border-[#e2d6bc] bg-[#f5eddc]/70 px-3 py-2 dark:border-[#2a4a35] dark:bg-[#112318]">
            <p className="text-[11px] font-medium text-[#23452f]/70 dark:text-[#f5eddc]/65">
              Target Limit
            </p>
            <p className="mt-0.5 font-mono text-sm font-bold text-[#23452f] dark:text-[#f5eddc]">
              {enableTargetSize && (targetMinKB || targetMaxKB)
                ? `${targetMinKB ?? 0}–${targetMaxKB ?? "∞"} KB`
                : "No limit"}
            </p>
            <p className="font-mono text-[10px] text-[#23452f]/60 dark:text-[#f5eddc]/55">
              DPI metadata: {dpi}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={!result || processing}
            onClick={handleDownload}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff7a59] px-4 py-3 text-sm font-semibold text-[#102016] shadow-sm transition hover:bg-[#ee6341] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {format === "application/pdf" ? (
              <FileText className="h-4 w-4" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download {formatLabel(format)}{" "}
            {result ? `(${formatBytes(outBytes)})` : ""}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={!result || format === "application/pdf"}
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#d9cbb0] bg-[#f5eddc] px-3 py-2 text-xs font-medium text-[#23452f] transition hover:bg-[#ebe1cc] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#2e523b] dark:bg-[#23452f] dark:text-[#f5eddc] dark:hover:bg-[#2c573c]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#23452f] dark:text-[#86d4a2]" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Image
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReplaceImage}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#d9cbb0] bg-[#f5eddc] px-3 py-2 text-xs font-medium text-[#23452f] transition hover:bg-[#ebe1cc] dark:border-[#2e523b] dark:bg-[#23452f] dark:text-[#f5eddc] dark:hover:bg-[#2c573c]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              New Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

async function convertToPngBlob(url: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unavailable"));
      ctx.drawImage(img, 0, 0);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG failed"))), "image/png");
    };
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = url;
  });
}