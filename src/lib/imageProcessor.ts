import { applyDpiMetadata } from "./dpi";
import { OutputFormat } from "./presets";

export interface CropRect {
  /** Normalized 0..1 relative to the transformed image bounding box */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ProcessOptions {
  targetWidthPx: number;
  targetHeightPx: number;
  dpi: number;
  format: OutputFormat;
  fitMode: "cover" | "contain";
  backgroundColor: string;
  transparentBg: boolean;
  rotation: number; // 0, 90, 180, 270
  fineAngle: number; // -15..15 degrees
  flipH: boolean;
  flipV: boolean;
  crop: CropRect;
  // Adjustments
  grayscale: boolean;
  signatureClean: boolean;
  signatureThreshold: number; // 110..235
  brightness: number; // 50..150 (%)
  contrast: number; // 50..200 (%)
  // Name & Date stamp
  stampEnabled: boolean;
  stampName: string;
  stampDate: string;
  // Compression
  enableTargetSize: boolean;
  minKB?: number;
  maxKB?: number;
  quality: number; // 10..100
  autoScaleDown: boolean;
}

export interface ProcessResult {
  blob: Blob;
  previewBlob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  bytes: number;
  usedQuality: number | null;
  wasScaledDown: boolean;
  meetsMaxKB: boolean | null;
  meetsMinKB: boolean | null;
  warnings: string[];
}

export function renderTransformedSource(
  img: HTMLImageElement,
  rotation: number,
  fineAngle: number,
  flipH: boolean,
  flipV: boolean,
  maxPreviewEdge?: number
): HTMLCanvasElement {
  const normRot = ((rotation % 360) + 360) % 360;
  const isSwapped = normRot === 90 || normRot === 270;
  const baseW = isSwapped ? img.naturalHeight : img.naturalWidth;
  const baseH = isSwapped ? img.naturalWidth : img.naturalHeight;

  const scale = maxPreviewEdge
    ? Math.min(1, maxPreviewEdge / Math.max(baseW, baseH))
    : 1;
  const w = Math.max(1, Math.round(baseW * scale));
  const h = Math.max(1, Math.round(baseH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(((normRot + fineAngle) * Math.PI) / 180);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  return canvas;
}

function applyPixelAdjustments(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: ProcessOptions
): void {
  if (!options.signatureClean) return;

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const threshold = options.signatureThreshold;
  const softness = 28;

  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha === 0) continue;

    // Luminance weighted for blue/black ink clarity
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (lum >= threshold) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    } else if (lum <= threshold - softness) {
      // Darken ink smoothly while keeping subtle anti-aliasing
      const factor = Math.max(0.08, lum / Math.max(1, threshold - softness)) * 0.45;
      data[i] = Math.round(data[i] * factor);
      data[i + 1] = Math.round(data[i + 1] * factor);
      data[i + 2] = Math.round(data[i + 2] * factor);
    } else {
      // Smooth transition zone to avoid jagged edges
      const t = (lum - (threshold - softness)) / softness;
      const inkBoost = 0.45 + t * 0.55;
      data[i] = Math.round(data[i] * inkBoost + (255 - data[i]) * t * 0.85);
      data[i + 1] = Math.round(data[i + 1] * inkBoost + (255 - data[i + 1]) * t * 0.85);
      data[i + 2] = Math.round(data[i + 2] * inkBoost + (255 - data[i + 2]) * t * 0.85);
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function drawStampBar(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  name: string,
  date: string
): void {
  const cleanName = name.trim();
  const cleanDate = date.trim();
  if (!cleanName && !cleanDate) return;

  const lines = [cleanName, cleanDate].filter(Boolean);
  const barRatio = lines.length === 2 ? 0.165 : 0.105;
  const barHeight = Math.max(28, Math.round(height * barRatio));
  const barY = height - barHeight;

  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, barY, width, barHeight);

  // Thin crisp top divider line
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(0, barY, width, Math.max(1, Math.round(height * 0.004)));

  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const maxTextWidth = width * 0.92;
  const baseFontSize = Math.max(
    10,
    Math.min(
      Math.round(barHeight * (lines.length === 2 ? 0.34 : 0.52)),
      Math.round(width * 0.095)
    )
  );

  lines.forEach((line, idx) => {
    let fontSize = baseFontSize;
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
    while (fontSize > 8 && ctx.measureText(line).width > maxTextWidth) {
      fontSize -= 1;
      ctx.font = `700 ${fontSize}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
    }
    const y =
      lines.length === 2
        ? barY + barHeight * (idx === 0 ? 0.34 : 0.72)
        : barY + barHeight * 0.52;
    ctx.fillText(line, width / 2, y);
  });

  ctx.restore();
}

function buildOutputCanvas(
  sourceCanvas: HTMLCanvasElement,
  outW: number,
  outH: number,
  options: ProcessOptions
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const canBeTransparent =
    options.transparentBg &&
    (options.format === "image/png" || options.format === "image/webp");

  if (!canBeTransparent) {
    ctx.fillStyle = options.backgroundColor || "#ffffff";
    ctx.fillRect(0, 0, outW, outH);
  } else {
    ctx.clearRect(0, 0, outW, outH);
  }

  // Reserve bottom space for stamp so the face isn't covered
  const hasStamp =
    options.stampEnabled &&
    (options.stampName.trim().length > 0 || options.stampDate.trim().length > 0);
  const stampLines = [options.stampName.trim(), options.stampDate.trim()].filter(Boolean).length;
  const stampReserve = hasStamp
    ? Math.max(28, Math.round(outH * (stampLines === 2 ? 0.165 : 0.105)))
    : 0;
  const drawAreaH = Math.max(16, outH - stampReserve);

  const sx = Math.max(0, Math.min(sourceCanvas.width - 1, options.crop.x * sourceCanvas.width));
  const sy = Math.max(0, Math.min(sourceCanvas.height - 1, options.crop.y * sourceCanvas.height));
  const sw = Math.max(1, Math.min(sourceCanvas.width - sx, options.crop.width * sourceCanvas.width));
  const sh = Math.max(1, Math.min(sourceCanvas.height - sy, options.crop.height * sourceCanvas.height));

  let dx = 0;
  let dy = 0;
  let dw = outW;
  let dh = drawAreaH;

  const srcAspect = sw / sh;
  const dstAspect = outW / drawAreaH;

  if (options.fitMode === "contain") {
    if (srcAspect > dstAspect) {
      dw = outW;
      dh = outW / srcAspect;
      dx = 0;
      dy = (drawAreaH - dh) / 2;
    } else {
      dh = drawAreaH;
      dw = drawAreaH * srcAspect;
      dx = (outW - dw) / 2;
      dy = 0;
    }
  } else {
    // Cover inside drawArea
    if (srcAspect > dstAspect) {
      const visibleSw = sh * dstAspect;
      const offsetX = (sw - visibleSw) / 2;
      ctx.save();
      ctx.filter = buildFilterString(options);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(sourceCanvas, sx + offsetX, sy, visibleSw, sh, 0, 0, outW, drawAreaH);
      ctx.restore();
      applyPixelAdjustments(ctx, outW, drawAreaH, options);
      if (hasStamp) {
        drawStampBar(ctx, outW, outH, options.stampName, options.stampDate);
      }
      return canvas;
    } else {
      const visibleSh = sw / dstAspect;
      const offsetY = (sh - visibleSh) / 2;
      ctx.save();
      ctx.filter = buildFilterString(options);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(sourceCanvas, sx, sy + offsetY, sw, visibleSh, 0, 0, outW, drawAreaH);
      ctx.restore();
      applyPixelAdjustments(ctx, outW, drawAreaH, options);
      if (hasStamp) {
        drawStampBar(ctx, outW, outH, options.stampName, options.stampDate);
      }
      return canvas;
    }
  }

  ctx.save();
  ctx.filter = buildFilterString(options);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(sourceCanvas, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();

  applyPixelAdjustments(ctx, outW, drawAreaH, options);

  if (hasStamp) {
    drawStampBar(ctx, outW, outH, options.stampName, options.stampDate);
  }

  return canvas;
}

function buildFilterString(options: ProcessOptions): string {
  const parts: string[] = [];
  if (options.brightness !== 100) parts.push(`brightness(${options.brightness}%)`);
  if (options.contrast !== 100) parts.push(`contrast(${options.contrast}%)`);
  if (options.grayscale || options.signatureClean) parts.push("grayscale(100%)");
  return parts.length > 0 ? parts.join(" ") : "none";
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: "image/jpeg" | "image/png" | "image/webp",
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas encoding failed"));
      },
      mimeType,
      quality
    );
  });
}

async function encodeRasterWithTarget(
  canvas: HTMLCanvasElement,
  mimeType: "image/jpeg" | "image/png" | "image/webp",
  options: ProcessOptions
): Promise<{ blob: Blob; usedQuality: number | null }> {
  const baseQ = Math.max(0.05, Math.min(1, options.quality / 100));

  if (mimeType === "image/png") {
    const raw = await canvasToBlob(canvas, mimeType);
    const withDpi = await applyDpiMetadata(raw, mimeType, options.dpi);
    return { blob: withDpi, usedQuality: null };
  }

  if (!options.enableTargetSize || (!options.maxKB && !options.minKB)) {
    const raw = await canvasToBlob(canvas, mimeType, baseQ);
    const withDpi = await applyDpiMetadata(raw, mimeType, options.dpi);
    return { blob: withDpi, usedQuality: Math.round(baseQ * 100) };
  }

  const maxBytes = options.maxKB ? options.maxKB * 1024 : Infinity;
  const minBytes = options.minKB ? options.minKB * 1024 : 0;

  // First try user's base quality
  let bestBlob = await applyDpiMetadata(
    await canvasToBlob(canvas, mimeType, baseQ),
    mimeType,
    options.dpi
  );
  let bestQ = baseQ;

  if (bestBlob.size <= maxBytes && bestBlob.size >= minBytes) {
    return { blob: bestBlob, usedQuality: Math.round(bestQ * 100) };
  }

  if (bestBlob.size > maxBytes) {
    // Binary search downward to find highest quality that fits <= maxBytes
    let low = 0.05;
    let high = baseQ;
    let foundFitting: { blob: Blob; q: number } | null = null;

    for (let i = 0; i < 10; i++) {
      const mid = (low + high) / 2;
      const candidate = await applyDpiMetadata(
        await canvasToBlob(canvas, mimeType, mid),
        mimeType,
        options.dpi
      );
      if (candidate.size <= maxBytes) {
        foundFitting = { blob: candidate, q: mid };
        low = mid;
      } else {
        high = mid;
      }
      if (high - low < 0.015) break;
    }

    if (foundFitting) {
      bestBlob = foundFitting.blob;
      bestQ = foundFitting.q;
    } else {
      const minBlob = await applyDpiMetadata(
        await canvasToBlob(canvas, mimeType, 0.05),
        mimeType,
        options.dpi
      );
      bestBlob = minBlob;
      bestQ = 0.05;
    }
  } else if (bestBlob.size < minBytes) {
    // Try pushing quality higher to clear minBytes if portal requires minimum KB
    let low = baseQ;
    let high = 1.0;
    for (let i = 0; i < 8; i++) {
      const mid = (low + high) / 2;
      const candidate = await applyDpiMetadata(
        await canvasToBlob(canvas, mimeType, mid),
        mimeType,
        options.dpi
      );
      if (candidate.size <= maxBytes) {
        bestBlob = candidate;
        bestQ = mid;
        if (candidate.size >= minBytes) break;
        low = mid;
      } else {
        high = mid;
      }
    }
  }

  return { blob: bestBlob, usedQuality: Math.round(bestQ * 100) };
}

export async function processImage(
  img: HTMLImageElement,
  options: ProcessOptions
): Promise<ProcessResult> {
  const transformed = renderTransformedSource(
    img,
    options.rotation,
    options.fineAngle,
    options.flipH,
    options.flipV
  );

  const isPdf = options.format === "application/pdf";
  const rasterMime: "image/jpeg" | "image/png" | "image/webp" =
    options.format === "application/pdf" ? "image/jpeg" : options.format;

  let outW = Math.max(16, Math.round(options.targetWidthPx));
  let outH = Math.max(16, Math.round(options.targetHeightPx));
  let wasScaledDown = false;

  let canvas = buildOutputCanvas(transformed, outW, outH, options);
  let { blob: rasterBlob, usedQuality } = await encodeRasterWithTarget(
    canvas,
    rasterMime,
    options
  );

  const maxBytes = options.enableTargetSize && options.maxKB ? options.maxKB * 1024 : Infinity;
  const minBytes = options.enableTargetSize && options.minKB ? options.minKB * 1024 : 0;

  // Optional smart resolution step-down when even lowest quality exceeds maxKB
  if (
    options.enableTargetSize &&
    options.autoScaleDown &&
    options.maxKB &&
    rasterBlob.size > maxBytes
  ) {
    let scale = 0.9;
    while (scale >= 0.25 && rasterBlob.size > maxBytes) {
      const tryW = Math.max(32, Math.round(options.targetWidthPx * scale));
      const tryH = Math.max(32, Math.round(options.targetHeightPx * scale));
      const tryCanvas = buildOutputCanvas(transformed, tryW, tryH, options);
      const attempt = await encodeRasterWithTarget(tryCanvas, rasterMime, options);
      canvas = tryCanvas;
      rasterBlob = attempt.blob;
      usedQuality = attempt.usedQuality;
      outW = tryW;
      outH = tryH;
      wasScaledDown = true;
      scale -= 0.1;
    }
  }

  let finalBlob: Blob = rasterBlob;
  if (isPdf) {
    const { jsPDF } = await import("jspdf");
    const mmW = (outW / Math.max(1, options.dpi)) * 25.4;
    const mmH = (outH / Math.max(1, options.dpi)) * 25.4;
    const orientation = mmW >= mmH ? "landscape" : "portrait";
    const doc = new jsPDF({
      orientation,
      unit: "mm",
      format: [mmW, mmH],
      compress: true,
    });
    const dataUrl = await blobToDataUrl(rasterBlob);
    doc.addImage(dataUrl, "JPEG", 0, 0, mmW, mmH, undefined, "FAST");
    finalBlob = doc.output("blob");
  }

  const warnings: string[] = [];
  const meetsMaxKB =
    options.enableTargetSize && options.maxKB ? finalBlob.size <= maxBytes : null;
  const meetsMinKB =
    options.enableTargetSize && options.minKB ? finalBlob.size >= minBytes : null;

  if (meetsMaxKB === false) {
    warnings.push(
      rasterMime === "image/png"
        ? "PNG is lossless and may exceed tight KB limits. Switch to JPEG or enable Auto-scale."
        : "Image is still above the target max KB. Enable Auto-scale or reduce dimensions."
    );
  }
  if (meetsMinKB === false) {
    warnings.push(
      `File is below ${options.minKB} KB. Increase dimensions, DPI, or switch to PNG to raise file size.`
    );
  }
  if (wasScaledDown) {
    warnings.push(`Auto-scaled output to ${outW}×${outH} px to stay within ${options.maxKB} KB.`);
  }

  const previewUrl = URL.createObjectURL(rasterBlob);

  return {
    blob: finalBlob,
    previewBlob: rasterBlob,
    previewUrl,
    width: outW,
    height: outH,
    bytes: finalBlob.size,
    usedQuality,
    wasScaledDown,
    meetsMaxKB,
    meetsMinKB,
    warnings,
  };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read blob"));
    reader.readAsDataURL(blob);
  });
}

export function generateSamplePortraitDataUrl(): string {
  const c = document.createElement("canvas");
  c.width = 700;
  c.height = 900;
  const ctx = c.getContext("2d");
  if (!ctx) return "";

  // Clean studio light background
  const bg = ctx.createLinearGradient(0, 0, 0, 900);
  bg.addColorStop(0, "#eef2f7");
  bg.addColorStop(1, "#dbe4f0");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 700, 900);

  // Subtle shoulders / shirt
  ctx.fillStyle = "#1e3a5f";
  ctx.beginPath();
  ctx.ellipse(350, 900, 290, 240, 0, Math.PI, 0, false);
  ctx.fill();

  // Collar
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.moveTo(270, 680);
  ctx.lineTo(350, 770);
  ctx.lineTo(430, 680);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = "#d9a684";
  ctx.fillRect(298, 560, 104, 150);

  // Ears
  ctx.fillStyle = "#d39b76";
  ctx.beginPath();
  ctx.ellipse(215, 425, 22, 42, -0.1, 0, Math.PI * 2);
  ctx.ellipse(485, 425, 22, 42, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = "#e2b18f";
  ctx.beginPath();
  ctx.ellipse(350, 415, 132, 168, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.ellipse(350, 310, 138, 100, 0, Math.PI, 0, false);
  ctx.quadraticCurveTo(490, 330, 475, 395);
  ctx.quadraticCurveTo(455, 300, 350, 285);
  ctx.quadraticCurveTo(245, 300, 225, 395);
  ctx.quadraticCurveTo(210, 330, 212, 310);
  ctx.fill();

  // Eyebrows
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(276, 378);
  ctx.quadraticCurveTo(304, 366, 330, 376);
  ctx.moveTo(370, 376);
  ctx.quadraticCurveTo(396, 366, 424, 378);
  ctx.stroke();

  // Eyes
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(303, 405, 9, 0, Math.PI * 2);
  ctx.arc(397, 405, 9, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.strokeStyle = "#b9815d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(350, 408);
  ctx.lineTo(342, 466);
  ctx.lineTo(358, 468);
  ctx.stroke();

  // Gentle smile
  ctx.strokeStyle = "#9d5c48";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(350, 495, 34, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Label watermark outside center
  ctx.fillStyle = "rgba(30, 41, 59, 0.55)";
  ctx.font = "600 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SAMPLE PORTRAIT", 350, 72);

  return c.toDataURL("image/png");
}