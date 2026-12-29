"use client";

import {
  Crop,
  FileOutput,
  FlipHorizontal2,
  FlipVertical2,
  Link2,
  Maximize2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Unlink2,
} from "lucide-react";
import {
  CROP_RATIOS,
  DimensionUnit,
  OutputFormat,
  formatLabel,
} from "@/lib/presets";

export type EditorTab = "crop" | "resize" | "format" | "extras";

export interface ControlTabsProps {
  activeTab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  // Crop
  cropRatioId: string;
  onCropRatioSelect: (id: string) => void;
  onRotate: (delta: number) => void;
  flipH: boolean;
  onFlipH: () => void;
  flipV: boolean;
  onFlipV: () => void;
  fineAngle: number;
  onFineAngle: (val: number) => void;
  // Resize
  widthVal: number;
  heightVal: number;
  unit: DimensionUnit;
  dpi: number;
  lockAspect: boolean;
  targetWidthPx: number;
  targetHeightPx: number;
  fitMode: "cover" | "contain";
  backgroundColor: string;
  transparentBg: boolean;
  onWidthChange: (val: number) => void;
  onHeightChange: (val: number) => void;
  onUnitChange: (unit: DimensionUnit) => void;
  onDpiChange: (dpi: number) => void;
  onToggleLockAspect: () => void;
  onFitModeChange: (mode: "cover" | "contain") => void;
  onBackgroundChange: (color: string, transparent: boolean) => void;
  // Format & Size
  format: OutputFormat;
  enableTargetSize: boolean;
  minKB: string;
  maxKB: string;
  quality: number;
  autoScaleDown: boolean;
  onFormatChange: (fmt: OutputFormat) => void;
  onToggleTargetSize: (val: boolean) => void;
  onMinKBChange: (val: string) => void;
  onMaxKBChange: (val: string) => void;
  onQualityChange: (val: number) => void;
  onAutoScaleChange: (val: boolean) => void;
  // Extras
  stampEnabled: boolean;
  stampName: string;
  stampDate: string;
  signatureClean: boolean;
  signatureThreshold: number;
  grayscale: boolean;
  brightness: number;
  contrast: number;
  onStampEnabled: (val: boolean) => void;
  onStampName: (val: string) => void;
  onStampDate: (val: string) => void;
  onSetTodayDate: () => void;
  onSignatureClean: (val: boolean) => void;
  onSignatureThreshold: (val: number) => void;
  onGrayscale: (val: boolean) => void;
  onBrightness: (val: number) => void;
  onContrast: (val: number) => void;
  onResetAdjustments: () => void;
}

const BG_SWATCHES = [
  { label: "White", color: "#ffffff" },
  { label: "Off-White", color: "#f8fafc" },
  { label: "Light Blue", color: "#dbeafe" },
  { label: "Light Grey", color: "#e2e8f0" },
  { label: "Black", color: "#0f172a" },
];

const KB_CHIPS = [
  { label: "10–20 KB", min: "10", max: "20" },
  { label: "20–50 KB", min: "20", max: "50" },
  { label: "≤ 50 KB", min: "", max: "50" },
  { label: "≤ 100 KB", min: "", max: "100" },
  { label: "≤ 200 KB", min: "", max: "200" },
  { label: "≤ 300 KB", min: "", max: "300" },
];

export function ControlTabs(p: ControlTabsProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#d9cbb0] bg-[#fffcf5] shadow-sm dark:border-[#2a4a35] dark:bg-[#172c1e]">
      <div className="grid grid-cols-4 border-b border-[#d9cbb0] bg-[#ebe1cc]/60 p-1.5 dark:border-[#2a4a35] dark:bg-[#102016]/70">
        {(
          [
            ["crop", "Crop", Crop],
            ["resize", "Resize", Maximize2],
            ["format", "Size & Format", FileOutput],
            ["extras", "Extras", SlidersHorizontal],
          ] as const
        ).map(([tab, label, Icon]) => {
          const active = p.activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => p.onTabChange(tab)}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
                active
                  ? "bg-[#23452f] text-[#f5eddc] shadow-xs dark:bg-[#ff7a59] dark:text-[#102016]"
                  : "text-[#23452f]/75 hover:text-[#23452f] dark:text-[#f5eddc]/70 dark:hover:text-[#f5eddc]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-5">
        {p.activeTab === "crop" && (
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#23452f]/70 dark:text-[#f5eddc]/65">
                Crop Aspect Ratio
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CROP_RATIOS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => p.onCropRatioSelect(r.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      p.cropRatioId === r.id
                        ? "border-[#ff7a59] bg-[#ff7a59]/14 text-[#23452f] dark:border-[#ff7a59] dark:bg-[#23452f] dark:text-[#ff7a59]"
                        : "border-[#d9cbb0] bg-[#f5eddc]/60 text-[#23452f] hover:border-[#23452f]/40 dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc]"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#23452f]/70 dark:text-[#f5eddc]/65">
                  Rotate &amp; Flip
                </label>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => p.onRotate(-90)}
                    className="flex flex-col items-center gap-1 rounded-xl border border-[#d9cbb0] bg-[#f5eddc]/50 py-2 text-[11px] font-medium text-[#23452f] hover:bg-[#ebe1cc] dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc] dark:hover:bg-[#1f3d2a]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    -90°
                  </button>
                  <button
                    type="button"
                    onClick={() => p.onRotate(90)}
                    className="flex flex-col items-center gap-1 rounded-xl border border-[#d9cbb0] bg-[#f5eddc]/50 py-2 text-[11px] font-medium text-[#23452f] hover:bg-[#ebe1cc] dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc] dark:hover:bg-[#1f3d2a]"
                  >
                    <RotateCw className="h-4 w-4" />
                    +90°
                  </button>
                  <button
                    type="button"
                    onClick={p.onFlipH}
                    className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-medium transition ${
                      p.flipH
                        ? "border-[#ff7a59] bg-[#ff7a59]/14 text-[#23452f] dark:border-[#ff7a59] dark:bg-[#23452f] dark:text-[#ff7a59]"
                        : "border-[#d9cbb0] bg-[#f5eddc]/50 text-[#23452f] hover:bg-[#ebe1cc] dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc] dark:hover:bg-[#1f3d2a]"
                    }`}
                  >
                    <FlipHorizontal2 className="h-4 w-4" />
                    Flip H
                  </button>
                  <button
                    type="button"
                    onClick={p.onFlipV}
                    className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-medium transition ${
                      p.flipV
                        ? "border-[#ff7a59] bg-[#ff7a59]/14 text-[#23452f] dark:border-[#ff7a59] dark:bg-[#23452f] dark:text-[#ff7a59]"
                        : "border-[#d9cbb0] bg-[#f5eddc]/50 text-[#23452f] hover:bg-[#ebe1cc] dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc] dark:hover:bg-[#1f3d2a]"
                    }`}
                  >
                    <FlipVertical2 className="h-4 w-4" />
                    Flip V
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wide text-[#23452f]/70 dark:text-[#f5eddc]/65">
                    Straighten Angle
                  </label>
                  <span className="font-mono text-xs font-semibold text-[#ff7a59]">
                    {p.fineAngle > 0 ? `+${p.fineAngle}°` : `${p.fineAngle}°`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={p.fineAngle}
                  onChange={(e) => p.onFineAngle(Number(e.target.value))}
                  className="studio-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-[#23452f]/60 dark:text-[#f5eddc]/55">
                  <span>-15°</span>
                  <button
                    type="button"
                    onClick={() => p.onFineAngle(0)}
                    className="hover:text-[#ff7a59]"
                  >
                    Reset 0°
                  </button>
                  <span>+15°</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {p.activeTab === "resize" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[96px] flex-1">
                <label className="mb-1 block text-xs font-medium text-[#23452f]/80 dark:text-[#f5eddc]/80">
                  Width ({p.unit})
                </label>
                <input
                  type="number"
                  min={p.unit === "px" ? 16 : 0.1}
                  step={p.unit === "px" ? 1 : 0.1}
                  value={p.widthVal}
                  onChange={(e) => p.onWidthChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#d9cbb0] bg-[#fffcf5] px-3 py-2 font-mono text-sm font-semibold text-[#23452f] focus:border-[#ff7a59] focus:outline-none focus:ring-2 focus:ring-[#ff7a59]/25 dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc]"
                />
              </div>

              <button
                type="button"
                onClick={p.onToggleLockAspect}
                title={p.lockAspect ? "Aspect ratio locked" : "Aspect ratio unlocked"}
                className={`mb-0.5 flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                  p.lockAspect
                    ? "border-[#ff7a59] bg-[#ff7a59]/14 text-[#23452f] dark:border-[#ff7a59] dark:bg-[#23452f] dark:text-[#ff7a59]"
                    : "border-[#d9cbb0] bg-[#ebe1cc]/60 text-[#23452f]/50 dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc]/50"
                }`}
              >
                {p.lockAspect ? (
                  <Link2 className="h-4 w-4" />
                ) : (
                  <Unlink2 className="h-4 w-4" />
                )}
              </button>

              <div className="min-w-[96px] flex-1">
                <label className="mb-1 block text-xs font-medium text-[#23452f]/80 dark:text-[#f5eddc]/80">
                  Height ({p.unit})
                </label>
                <input
                  type="number"
                  min={p.unit === "px" ? 16 : 0.1}
                  step={p.unit === "px" ? 1 : 0.1}
                  value={p.heightVal}
                  onChange={(e) => p.onHeightChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#d9cbb0] bg-[#fffcf5] px-3 py-2 font-mono text-sm font-semibold text-[#23452f] focus:border-[#ff7a59] focus:outline-none focus:ring-2 focus:ring-[#ff7a59]/25 dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc]"
                />
              </div>

              <div className="w-24">
                <label className="mb-1 block text-xs font-medium text-[#23452f]/80 dark:text-[#f5eddc]/80">
                  Unit
                </label>
                <select
                  value={p.unit}
                  onChange={(e) => p.onUnitChange(e.target.value as DimensionUnit)}
                  className="w-full rounded-xl border border-[#d9cbb0] bg-[#fffcf5] px-2.5 py-2 text-sm font-semibold text-[#23452f] focus:border-[#ff7a59] focus:outline-none dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc]"
                >
                  <option value="px">px</option>
                  <option value="cm">cm</option>
                  <option value="mm">mm</option>
                  <option value="in">in</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f5eddc]/80 px-3 py-2 text-xs dark:bg-[#112318]">
              <span className="text-[#23452f]/70 dark:text-[#f5eddc]/65">
                Calculated Output Pixels:
              </span>
              <span className="font-mono font-bold text-[#23452f] dark:text-[#f5eddc]">
                {p.targetWidthPx} × {p.targetHeightPx} px @ {p.dpi} DPI
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#23452f]/70 dark:text-[#f5eddc]/65">
                  DPI Metadata
                </label>
                <div className="flex items-center gap-1.5">
                  {[96, 150, 200, 300].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => p.onDpiChange(val)}
                      className={`flex-1 rounded-lg border py-1.5 font-mono text-xs font-semibold transition ${
                        p.dpi === val
                          ? "border-[#ff7a59] bg-[#ff7a59]/14 text-[#23452f] dark:border-[#ff7a59] dark:bg-[#23452f] dark:text-[#ff7a59]"
                          : "border-[#d9cbb0] bg-[#f5eddc]/50 text-[#23452f] hover:bg-[#ebe1cc] dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc] dark:hover:bg-[#1f3d2a]"
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={72}
                    max={600}
                    value={p.dpi}
                    onChange={(e) =>
                      p.onDpiChange(Math.max(72, Math.min(600, Number(e.target.value) || 200)))
                    }
                    aria-label="Custom DPI"
                    className="w-16 rounded-lg border border-[#d9cbb0] bg-[#fffcf5] px-2 py-1.5 text-center font-mono text-xs font-semibold text-[#23452f] focus:border-[#ff7a59] focus:outline-none dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#23452f]/70 dark:text-[#f5eddc]/65">
                  Fit Mode
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => p.onFitModeChange("cover")}
                    className={`rounded-lg border py-1.5 text-xs font-semibold transition ${
                      p.fitMode === "cover"
                        ? "border-[#ff7a59] bg-[#ff7a59]/14 text-[#23452f] dark:border-[#ff7a59] dark:bg-[#23452f] dark:text-[#ff7a59]"
                        : "border-[#d9cbb0] bg-[#f5eddc]/50 text-[#23452f]/80 dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc]/80"
                    }`}
                  >
                    Fill (Cover)
                  </button>
                  <button
                    type="button"
                    onClick={() => p.onFitModeChange("contain")}
                    className={`rounded-lg border py-1.5 text-xs font-semibold transition ${
                      p.fitMode === "contain"
                        ? "border-[#ff7a59] bg-[#ff7a59]/14 text-[#23452f] dark:border-[#ff7a59] dark:bg-[#23452f] dark:text-[#ff7a59]"
                        : "border-[#d9cbb0] bg-[#f5eddc]/50 text-[#23452f]/80 dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc]/80"
                    }`}
                  >
                    Fit Inside
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#23452f]/70 dark:text-[#f5eddc]/65">
                Background Fill
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {BG_SWATCHES.map((sw) => (
                  <button
                    key={sw.color}
                    type="button"
                    onClick={() => p.onBackgroundChange(sw.color, false)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      !p.transparentBg && p.backgroundColor === sw.color
                        ? "border-[#ff7a59] ring-1 ring-[#ff7a59]/50"
                        : "border-[#d9cbb0] dark:border-[#2e523b]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-[#23452f]/30 dark:border-[#f5eddc]/30"
                      style={{ backgroundColor: sw.color }}
                    />
                    {sw.label}
                  </button>
                ))}
                {(p.format === "image/png" || p.format === "image/webp") && (
                  <button
                    type="button"
                    onClick={() => p.onBackgroundChange(p.backgroundColor, true)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      p.transparentBg
                        ? "border-[#ff7a59] bg-[#ff7a59]/14 text-[#23452f] dark:border-[#ff7a59] dark:bg-[#23452f] dark:text-[#ff7a59]"
                        : "border-[#d9cbb0] dark:border-[#2e523b]"
                    }`}
                  >
                    Transparent
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {p.activeTab === "format" && (
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#23452f]/70 dark:text-[#f5eddc]/65">
                Output Format
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                    "application/pdf",
                  ] as OutputFormat[]
                ).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => p.onFormatChange(fmt)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                      p.format === fmt
                        ? "border-[#ff7a59] bg-[#ff7a59]/14 text-[#23452f] dark:border-[#ff7a59] dark:bg-[#23452f] dark:text-[#ff7a59]"
                        : "border-[#d9cbb0] bg-[#f5eddc]/50 text-[#23452f] hover:bg-[#ebe1cc] dark:border-[#2e523b] dark:bg-[#112318] dark:text-[#f5eddc] dark:hover:bg-[#1f3d2a]"
                    }`}
                  >
                    {formatLabel(fmt)}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#d9cbb0] bg-[#f5eddc]/70 p-4 dark:border-[#2a4a35] dark:bg-[#112318]">
              <label className="flex cursor-pointer items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#23452f] dark:text-[#f5eddc]">
                    Compress to Exact KB Limit
                  </p>
                  <p className="text-xs text-[#23452f]/70 dark:text-[#f5eddc]/65">
                    Automatically tunes quality to fit portal upload limits
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={p.enableTargetSize}
                  onChange={(e) => p.onToggleTargetSize(e.target.checked)}
                  className="h-4 w-4 accent-[#ff7a59]"
                />
              </label>

              {p.enableTargetSize && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#23452f]/80 dark:text-[#f5eddc]/80">
                        Min Size (KB, optional)
                      </label>
                      <input
                        type="number"
                        min={1}
                        placeholder="e.g. 10"
                        value={p.minKB}
                        onChange={(e) => p.onMinKBChange(e.target.value)}
                        className="w-full rounded-lg border border-[#d9cbb0] bg-[#fffcf5] px-3 py-1.5 font-mono text-sm text-[#23452f] focus:border-[#ff7a59] focus:outline-none dark:border-[#2e523b] dark:bg-[#102016] dark:text-[#f5eddc]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#23452f]/80 dark:text-[#f5eddc]/80">
                        Max Size (KB)
                      </label>
                      <input
                        type="number"
                        min={2}
                        placeholder="e.g. 50"
                        value={p.maxKB}
                        onChange={(e) => p.onMaxKBChange(e.target.value)}
                        className="w-full rounded-lg border border-[#d9cbb0] bg-[#fffcf5] px-3 py-1.5 font-mono text-sm text-[#23452f] focus:border-[#ff7a59] focus:outline-none dark:border-[#2e523b] dark:bg-[#102016] dark:text-[#f5eddc]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {KB_CHIPS.map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => {
                          p.onMinKBChange(chip.min);
                          p.onMaxKBChange(chip.max);
                        }}
                        className="rounded-md border border-[#d9cbb0] bg-[#fffcf5] px-2.5 py-1 font-mono text-[11px] font-medium text-[#23452f] hover:border-[#ff7a59] hover:text-[#ff7a59] dark:border-[#2e523b] dark:bg-[#172c1e] dark:text-[#f5eddc]"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-[#23452f]/80 dark:text-[#f5eddc]/80">
                    <input
                      type="checkbox"
                      checked={p.autoScaleDown}
                      onChange={(e) => p.onAutoScaleChange(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#ff7a59]"
                    />
                    Auto-scale resolution down if lowest quality still exceeds Max KB
                  </label>
                </div>
              )}
            </div>

            {p.format !== "image/png" && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wide text-[#23452f]/70 dark:text-[#f5eddc]/65">
                    {p.enableTargetSize ? "Max / Starting Quality" : "Output Quality"}
                  </label>
                  <span className="font-mono text-xs font-bold text-[#ff7a59]">
                    {p.quality}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={p.quality}
                  onChange={(e) => p.onQualityChange(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>
            )}
          </div>
        )}

        {p.activeTab === "extras" && (
          <div className="space-y-5">
            <div className="rounded-xl border border-[#d9cbb0] bg-[#f5eddc]/70 p-4 dark:border-[#2a4a35] dark:bg-[#112318]">
              <label className="flex cursor-pointer items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#23452f] dark:text-[#f5eddc]">
                    Name &amp; Date Stamp (Exam Photos)
                  </p>
                  <p className="text-xs text-[#23452f]/70 dark:text-[#f5eddc]/65">
                    Adds a clean white strip below the photo (SSC / UPSC / NEET)
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={p.stampEnabled}
                  onChange={(e) => p.onStampEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#ff7a59]"
                />
              </label>

              {p.stampEnabled && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#23452f]/80 dark:text-[#f5eddc]/80">
                      Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. RAHUL SHARMA"
                      value={p.stampName}
                      onChange={(e) => p.onStampName(e.target.value)}
                      className="w-full rounded-lg border border-[#d9cbb0] bg-[#fffcf5] px-3 py-1.5 text-sm text-[#23452f] focus:border-[#ff7a59] focus:outline-none dark:border-[#2e523b] dark:bg-[#102016] dark:text-[#f5eddc]"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-xs font-medium text-[#23452f]/80 dark:text-[#f5eddc]/80">
                        Date of Photo
                      </label>
                      <button
                        type="button"
                        onClick={p.onSetTodayDate}
                        className="text-[11px] font-medium text-[#ff7a59] hover:underline"
                      >
                        Today
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="DD-MM-YYYY"
                      value={p.stampDate}
                      onChange={(e) => p.onStampDate(e.target.value)}
                      className="w-full rounded-lg border border-[#d9cbb0] bg-[#fffcf5] px-3 py-1.5 font-mono text-sm text-[#23452f] focus:border-[#ff7a59] focus:outline-none dark:border-[#2e523b] dark:bg-[#102016] dark:text-[#f5eddc]"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#d9cbb0] bg-[#f5eddc]/70 p-4 dark:border-[#2a4a35] dark:bg-[#112318]">
              <label className="flex cursor-pointer items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#23452f] dark:text-[#f5eddc]">
                    Signature Clean (White Background Boost)
                  </p>
                  <p className="text-xs text-[#23452f]/70 dark:text-[#f5eddc]/65">
                    Removes paper shadows &amp; darkens ink for scanned signatures
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={p.signatureClean}
                  onChange={(e) => p.onSignatureClean(e.target.checked)}
                  className="h-4 w-4 accent-[#ff7a59]"
                />
              </label>

              {p.signatureClean && (
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#23452f]/80 dark:text-[#f5eddc]/80">
                      White Cleanup Threshold
                    </span>
                    <span className="font-mono font-semibold text-[#ff7a59]">
                      {p.signatureThreshold}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={110}
                    max={235}
                    value={p.signatureThreshold}
                    onChange={(e) => p.onSignatureThreshold(Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#23452f] dark:text-[#f5eddc]">
                  <input
                    type="checkbox"
                    checked={p.grayscale}
                    onChange={(e) => p.onGrayscale(e.target.checked)}
                    className="h-4 w-4 accent-[#ff7a59]"
                  />
                  Grayscale / Black &amp; White
                </label>
                <button
                  type="button"
                  onClick={p.onResetAdjustments}
                  className="text-xs font-medium text-[#ff7a59] hover:underline"
                >
                  Reset adjustments
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#23452f]/80 dark:text-[#f5eddc]/80">Brightness</span>
                    <span className="font-mono font-semibold">{p.brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={140}
                    value={p.brightness}
                    onChange={(e) => p.onBrightness(Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#23452f]/80 dark:text-[#f5eddc]/80">Contrast</span>
                    <span className="font-mono font-semibold">{p.contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={180}
                    value={p.contrast}
                    onChange={(e) => p.onContrast(Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}