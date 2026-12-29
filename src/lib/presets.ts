export type DimensionUnit = "px" | "cm" | "mm" | "in";
export type OutputFormat = "image/jpeg" | "image/png" | "image/webp" | "application/pdf";
export type PresetCategory = "photo" | "signature" | "document" | "global" | "custom";

export interface PortalPreset {
  id: string;
  name: string;
  shortLabel: string;
  category: PresetCategory;
  region: "India" | "Global" | "Custom";
  description: string;
  width: number;
  height: number;
  unit: DimensionUnit;
  dpi: number;
  minKB?: number;
  maxKB?: number;
  format: OutputFormat;
  defaultBackground: string;
  showFaceGuide?: boolean;
  suggestNameDate?: boolean;
  suggestSignatureClean?: boolean;
  notes: string;
}

export const PORTAL_PRESETS: PortalPreset[] = [
  {
    id: "india-passport",
    name: "Indian Passport Photo",
    shortLabel: "Passport 3.5×4.5",
    category: "photo",
    region: "India",
    description: "Standard 3.5 × 4.5 cm color photograph",
    width: 3.5,
    height: 4.5,
    unit: "cm",
    dpi: 200,
    minKB: 10,
    maxKB: 50,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    showFaceGuide: true,
    notes: "Plain light/white background, face covering ~70–80% of frame.",
  },
  {
    id: "ssc-photo",
    name: "SSC Photo (CGL / CHSL / MTS)",
    shortLabel: "SSC Photo",
    category: "photo",
    region: "India",
    description: "3.5 × 4.5 cm • 20–50 KB • JPEG",
    width: 3.5,
    height: 4.5,
    unit: "cm",
    dpi: 200,
    minKB: 20,
    maxKB: 50,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    showFaceGuide: true,
    suggestNameDate: true,
    notes: "Check official notification if Name & Date stamp is required.",
  },
  {
    id: "upsc-photo",
    name: "UPSC / IAS Photo",
    shortLabel: "UPSC Photo",
    category: "photo",
    region: "India",
    description: "500 × 500 px square • 20–300 KB • JPEG",
    width: 500,
    height: 500,
    unit: "px",
    dpi: 200,
    minKB: 20,
    maxKB: 300,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    showFaceGuide: true,
    suggestNameDate: true,
    notes: "UPSC accepts square images between 350×350 and 1000×1000 px.",
  },
  {
    id: "neet-jee-photo",
    name: "NEET / JEE Main Photo",
    shortLabel: "NEET / JEE",
    category: "photo",
    region: "India",
    description: "3.5 × 4.5 cm • 10–200 KB • JPEG",
    width: 3.5,
    height: 4.5,
    unit: "cm",
    dpi: 200,
    minKB: 10,
    maxKB: 200,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    showFaceGuide: true,
    suggestNameDate: true,
    notes: "White background; 80% face visibility with ears clearly visible.",
  },
  {
    id: "pan-photo",
    name: "PAN Card Photo (NSDL / UTI)",
    shortLabel: "PAN Photo",
    category: "photo",
    region: "India",
    description: "2.5 × 3.5 cm • 200 DPI • ≤ 50 KB",
    width: 2.5,
    height: 3.5,
    unit: "cm",
    dpi: 200,
    minKB: 5,
    maxKB: 50,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    showFaceGuide: true,
    notes: "NSDL/UTIITSL specify 200 DPI JPEG under 50 KB.",
  },
  {
    id: "ssc-signature",
    name: "SSC / UPSC Signature",
    shortLabel: "Signature 4×2",
    category: "signature",
    region: "India",
    description: "4 × 2 cm • 10–20 KB • JPEG",
    width: 4,
    height: 2,
    unit: "cm",
    dpi: 200,
    minKB: 10,
    maxKB: 20,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    suggestSignatureClean: true,
    notes: "Use Signature Clean mode for crisp dark ink on pure white.",
  },
  {
    id: "pan-signature",
    name: "PAN Card Signature",
    shortLabel: "PAN Sign",
    category: "signature",
    region: "India",
    description: "4.5 × 2 cm • 200 DPI • ≤ 50 KB",
    width: 4.5,
    height: 2,
    unit: "cm",
    dpi: 200,
    minKB: 5,
    maxKB: 50,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    suggestSignatureClean: true,
    notes: "Black or blue ink on clean white paper, 200 DPI JPEG.",
  },
  {
    id: "thumb-impression",
    name: "Left Thumb Impression",
    shortLabel: "Thumb Print",
    category: "signature",
    region: "India",
    description: "240 × 240 px • 10–50 KB • JPEG",
    width: 240,
    height: 240,
    unit: "px",
    dpi: 200,
    minKB: 10,
    maxKB: 50,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    notes: "Commonly required for IBPS, SBI, railway, and state exams.",
  },
  {
    id: "aadhaar-doc",
    name: "ID / Document Scan (A4)",
    shortLabel: "Doc Scan ≤200KB",
    category: "document",
    region: "India",
    description: "1200 × 1600 px • ≤ 200 KB • JPEG",
    width: 1200,
    height: 1600,
    unit: "px",
    dpi: 150,
    maxKB: 200,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    notes: "Readable ID card or certificate; switch output to PDF if needed.",
  },
  {
    id: "us-passport",
    name: "US Visa / Passport (2×2 in)",
    shortLabel: "US 2×2 in",
    category: "global",
    region: "Global",
    description: "2 × 2 in (600 × 600 px) • 300 DPI • ≤ 240 KB",
    width: 2,
    height: 2,
    unit: "in",
    dpi: 300,
    minKB: 20,
    maxKB: 240,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    showFaceGuide: true,
    notes: "Square 1:1 ratio, 600×600 to 1200×1200 px, ≤ 240 KB JPEG.",
  },
  {
    id: "custom",
    name: "Custom Size",
    shortLabel: "Custom",
    category: "custom",
    region: "Custom",
    description: "Set any width, height, unit, DPI, and KB limit",
    width: 800,
    height: 600,
    unit: "px",
    dpi: 300,
    format: "image/jpeg",
    defaultBackground: "#ffffff",
    notes: "Freely adjust dimensions, crop ratio, format, and target file size.",
  },
];

export const CROP_RATIOS: { id: string; label: string; value: number | null }[] = [
  { id: "target", label: "Match Output", value: -1 },
  { id: "free", label: "Free", value: null },
  { id: "1:1", label: "1:1", value: 1 },
  { id: "3.5:4.5", label: "3.5:4.5", value: 3.5 / 4.5 },
  { id: "4:5", label: "4:5", value: 4 / 5 },
  { id: "2:1", label: "2:1 (Sign)", value: 2 },
  { id: "4:3", label: "4:3", value: 4 / 3 },
  { id: "16:9", label: "16:9", value: 16 / 9 },
  { id: "a4", label: "A4", value: 210 / 297 },
];

export const MAX_OUTPUT_DIMENSION = 4096;

export function toPixels(value: number, unit: DimensionUnit, dpi: number): number {
  const safeVal = Number.isFinite(value) && value > 0 ? value : 1;
  const safeDpi = Number.isFinite(dpi) && dpi > 0 ? dpi : 96;
  let px: number;
  switch (unit) {
    case "px":
      px = safeVal;
      break;
    case "in":
      px = safeVal * safeDpi;
      break;
    case "cm":
      px = (safeVal / 2.54) * safeDpi;
      break;
    case "mm":
      px = (safeVal / 25.4) * safeDpi;
      break;
  }
  return Math.max(16, Math.min(MAX_OUTPUT_DIMENSION, Math.round(px)));
}

export function fromPixels(px: number, unit: DimensionUnit, dpi: number): number {
  const safeDpi = Number.isFinite(dpi) && dpi > 0 ? dpi : 96;
  switch (unit) {
    case "px":
      return Math.round(px);
    case "in":
      return Number((px / safeDpi).toFixed(2));
    case "cm":
      return Number(((px / safeDpi) * 2.54).toFixed(2));
    case "mm":
      return Number(((px / safeDpi) * 25.4).toFixed(1));
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatExtension(format: OutputFormat): string {
  switch (format) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "application/pdf":
      return "pdf";
  }
}

export function formatLabel(format: OutputFormat): string {
  switch (format) {
    case "image/jpeg":
      return "JPEG";
    case "image/png":
      return "PNG";
    case "image/webp":
      return "WebP";
    case "application/pdf":
      return "PDF";
  }
}