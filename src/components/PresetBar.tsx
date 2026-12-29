"use client";

import { Info, Sparkles } from "lucide-react";
import {
  PORTAL_PRESETS,
  PortalPreset,
  PresetCategory,
} from "@/lib/presets";

interface PresetBarProps {
  presetCategory: PresetCategory | "all";
  onCategoryChange: (category: PresetCategory | "all") => void;
  activePresetId: string;
  onSelectPreset: (preset: PortalPreset) => void;
}

const CATEGORIES: readonly [PresetCategory | "all", string][] = [
  ["all", "All"],
  ["photo", "Photos"],
  ["signature", "Signatures"],
  ["document", "Docs"],
  ["global", "Global"],
];

export function PresetBar({
  presetCategory,
  onCategoryChange,
  activePresetId,
  onSelectPreset,
}: PresetBarProps) {
  const activePreset =
    PORTAL_PRESETS.find((p) => p.id === activePresetId) ?? PORTAL_PRESETS[0];

  const filtered =
    presetCategory === "all"
      ? PORTAL_PRESETS
      : PORTAL_PRESETS.filter((p) => p.category === presetCategory);

  return (
    <div className="rounded-2xl border border-[#d9cbb0] bg-[#fffcf5] p-4 shadow-sm dark:border-[#2a4a35] dark:bg-[#172c1e]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#ff7a59]" />
          <h2 className="text-sm font-semibold text-[#23452f] dark:text-[#f5eddc]">
            Quick Portal Presets
          </h2>
          <span className="hidden rounded-full bg-[#ebe1cc] px-2 py-0.5 text-[11px] font-medium text-[#23452f]/80 sm:inline-block dark:bg-[#23452f] dark:text-[#f5eddc]/80">
            Auto-sets size, DPI &amp; KB limit
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map(([cat, label]) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                presetCategory === cat
                  ? "bg-[#23452f] text-[#f5eddc] dark:bg-[#ff7a59] dark:text-[#102016]"
                  : "bg-[#ebe1cc] text-[#23452f]/80 hover:bg-[#e0d2b6] dark:bg-[#1e3a28] dark:text-[#f5eddc]/80 dark:hover:bg-[#284d35]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {filtered.map((preset) => {
          const active = preset.id === activePresetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition ${
                active
                  ? "border-[#ff7a59] bg-[#ff7a59]/12 ring-1 ring-[#ff7a59]/40 dark:border-[#ff7a59] dark:bg-[#23452f]"
                  : "border-[#e2d6bc] bg-[#f5eddc]/65 hover:border-[#23452f]/40 hover:bg-[#f5eddc] dark:border-[#2a4a35] dark:bg-[#112318] dark:hover:border-[#ff7a59]/50 dark:hover:bg-[#1b3625]"
              }`}
            >
              <span
                className={`text-xs font-semibold ${
                  active
                    ? "text-[#23452f] dark:text-[#ff7a59]"
                    : "text-[#23452f] dark:text-[#f5eddc]"
                }`}
              >
                {preset.shortLabel}
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-[#23452f]/65 dark:text-[#f5eddc]/65">
                {preset.width}×{preset.height} {preset.unit}
                {preset.maxKB ? ` • ≤${preset.maxKB}KB` : ""}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[11px] text-[#23452f]/70 dark:text-[#f5eddc]/65">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff7a59]" />
        <span>
          <strong className="font-semibold text-[#23452f] dark:text-[#f5eddc]">
            {activePreset.name}:
          </strong>{" "}
          {activePreset.notes} Specs can change — always double-check the latest official notification.
        </span>
      </p>
    </div>
  );
}