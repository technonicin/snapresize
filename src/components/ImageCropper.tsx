"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CropRect, renderTransformedSource } from "@/lib/imageProcessor";

interface ImageCropperProps {
  image: HTMLImageElement;
  crop: CropRect;
  onCropChange: (crop: CropRect) => void;
  aspectRatio: number | null; // null = freeform
  rotation: number;
  fineAngle: number;
  flipH: boolean;
  flipV: boolean;
  showFaceGuide: boolean;
  showGrid: boolean;
  grayscale: boolean;
  brightness: number;
  contrast: number;
}

type DragHandle = "move" | "nw" | "ne" | "sw" | "se" | "n" | "e" | "s" | "w";

interface DragState {
  handle: DragHandle;
  startX: number;
  startY: number;
  startCrop: CropRect;
  displayW: number;
  displayH: number;
}

const MIN_SIZE_PX = 24;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function ImageCropper({
  image,
  crop,
  onCropChange,
  aspectRatio,
  rotation,
  fineAngle,
  flipH,
  flipV,
  showFaceGuide,
  showGrid,
  grayscale,
  brightness,
  contrast,
}: ImageCropperProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stageSize, setStageSize] = useState({ width: 520, height: 380 });
  const dragRef = useRef<DragState | null>(null);

  // Measure container size responsively
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Generate a preview canvas whenever transform changes
  const transformedCanvas = useMemo(() => {
    return renderTransformedSource(image, rotation, fineAngle, flipH, flipV, 1100);
  }, [image, rotation, fineAngle, flipH, flipV]);

  const srcW = transformedCanvas.width;
  const srcH = transformedCanvas.height;

  // Fit transformed image cleanly inside stage with slight padding
  const pad = 16;
  const availW = Math.max(100, stageSize.width - pad * 2);
  const availH = Math.max(100, stageSize.height - pad * 2);
  const fitScale = Math.min(availW / srcW, availH / srcH);
  const displayW = Math.round(srcW * fitScale);
  const displayH = Math.round(srcH * fitScale);

  // Draw the transformed image into the visible canvas
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width = displayW;
    c.height = displayH;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, displayW, displayH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(transformedCanvas, 0, 0, displayW, displayH);
  }, [transformedCanvas, displayW, displayH]);

  const startDrag = (handle: DragHandle, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
      displayW,
      displayH,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = (e.clientX - drag.startX) / drag.displayW;
    const dy = (e.clientY - drag.startY) / drag.displayH;
    const sc = drag.startCrop;
    const minW = Math.min(0.9, MIN_SIZE_PX / drag.displayW);
    const minH = Math.min(0.9, MIN_SIZE_PX / drag.displayH);

    if (drag.handle === "move") {
      onCropChange({
        x: clamp(sc.x + dx, 0, 1 - sc.width),
        y: clamp(sc.y + dy, 0, 1 - sc.height),
        width: sc.width,
        height: sc.height,
      });
      return;
    }

    // Pixel-space ratio in normalized coordinates
    const imgAspect = drag.displayW / drag.displayH;
    const normRatio = aspectRatio ? aspectRatio / imgAspect : null;

    let left = sc.x;
    let top = sc.y;
    let right = sc.x + sc.width;
    let bottom = sc.y + sc.height;

    if (drag.handle.includes("w")) left = clamp(sc.x + dx, 0, right - minW);
    if (drag.handle.includes("e")) right = clamp(sc.x + sc.width + dx, left + minW, 1);
    if (drag.handle.includes("n")) top = clamp(sc.y + dy, 0, bottom - minH);
    if (drag.handle.includes("s")) bottom = clamp(sc.y + sc.height + dy, top + minH, 1);

    let newW = right - left;
    let newH = bottom - top;

    if (normRatio !== null) {
      if (drag.handle === "n" || drag.handle === "s") {
        newW = newH * normRatio;
        const centerX = sc.x + sc.width / 2;
        left = centerX - newW / 2;
        right = centerX + newW / 2;
        if (left < 0) {
          left = 0;
          right = Math.min(1, newW);
        }
        if (right > 1) {
          right = 1;
          left = Math.max(0, 1 - newW);
        }
        newW = right - left;
        newH = newW / normRatio;
        if (drag.handle === "n") top = bottom - newH;
        else bottom = top + newH;
      } else {
        newH = newW / normRatio;
        if (drag.handle === "e" || drag.handle === "w") {
          const centerY = sc.y + sc.height / 2;
          top = centerY - newH / 2;
          bottom = centerY + newH / 2;
          if (top < 0) {
            top = 0;
            bottom = Math.min(1, newH);
          }
          if (bottom > 1) {
            bottom = 1;
            top = Math.max(0, 1 - newH);
          }
          newH = bottom - top;
          newW = newH * normRatio;
          if (drag.handle === "w") left = right - newW;
          else right = left + newW;
        } else {
          // Corner handle with locked aspect ratio
          if (drag.handle.includes("n")) {
            if (bottom - newH < 0) {
              newH = bottom;
              newW = newH * normRatio;
              top = 0;
            } else {
              top = bottom - newH;
            }
          } else {
            if (top + newH > 1) {
              newH = 1 - top;
              newW = newH * normRatio;
              bottom = 1;
            } else {
              bottom = top + newH;
            }
          }
          if (drag.handle.includes("w")) {
            left = clamp(right - newW, 0, right - minW);
            newW = right - left;
            newH = newW / normRatio;
            if (drag.handle.includes("n")) top = bottom - newH;
            else bottom = top + newH;
          } else {
            right = clamp(left + newW, left + minW, 1);
            newW = right - left;
            newH = newW / normRatio;
            if (drag.handle.includes("n")) top = bottom - newH;
            else bottom = top + newH;
          }
        }
      }
    }

    newW = clamp(right - left, minW, 1);
    newH = clamp(bottom - top, minH, 1);
    left = clamp(left, 0, 1 - newW);
    top = clamp(top, 0, 1 - newH);

    onCropChange({ x: left, y: top, width: newW, height: newH });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const cropPxLeft = crop.x * displayW;
  const cropPxTop = crop.y * displayH;
  const cropPxW = crop.width * displayW;
  const cropPxH = crop.height * displayH;

  // Approximate cropped natural pixels for live badge
  const isSwapped = ((rotation % 360) + 360) % 360 === 90 || ((rotation % 360) + 360) % 360 === 270;
  const fullNatW = isSwapped ? image.naturalHeight : image.naturalWidth;
  const fullNatH = isSwapped ? image.naturalWidth : image.naturalHeight;
  const natCropW = Math.round(crop.width * fullNatW);
  const natCropH = Math.round(crop.height * fullNatH);

  const filterStyle = [
    brightness !== 100 ? `brightness(${brightness}%)` : "",
    contrast !== 100 ? `contrast(${contrast}%)` : "",
    grayscale ? "grayscale(100%)" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={stageRef}
      className="relative flex h-[340px] w-full select-none items-center justify-center overflow-hidden rounded-xl bg-[#14281b] sm:h-[420px]"
    >
      {/* Subtle background grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "radial-gradient(circle, #94a3b8 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div
        className="relative touch-none"
        style={{ width: displayW, height: displayH }}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <canvas
          ref={canvasRef}
          className="block rounded-sm"
          style={{
            width: displayW,
            height: displayH,
            filter: filterStyle || "none",
          }}
        />

        {/* Active crop selection box with dimmed outer backdrop via box-shadow */}
        <div
          onPointerDown={(e) => startDrag("move", e)}
          style={{
            left: cropPxLeft,
            top: cropPxTop,
            width: cropPxW,
            height: cropPxH,
            boxShadow: "0 0 0 9999px rgba(16, 32, 22, 0.62)",
          }}
          className="absolute cursor-move border-2 border-[#f5eddc]/95"
        >
          {/* Live pixel readout chip */}
          <span className="pointer-events-none absolute left-1.5 top-1.5 rounded bg-[#23452f]/90 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#f5eddc] backdrop-blur-sm">
            {natCropW}×{natCropH}
          </span>

          {/* Rule of thirds grid */}
          {showGrid && (
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute bottom-0 left-1/3 top-0 w-px bg-white/35" />
              <div className="absolute bottom-0 left-2/3 top-0 w-px bg-white/35" />
              <div className="absolute left-0 right-0 top-1/3 h-px bg-white/35" />
              <div className="absolute left-0 right-0 top-2/3 h-px bg-white/35" />
            </div>
          )}

          {/* Passport / ID Face Alignment Oval Guide */}
          {showFaceGuide && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div
                className="rounded-full border border-dashed border-[#f5eddc]/90 shadow-[0_0_0_1px_rgba(0,0,0,0.25)]"
                style={{
                  width: "62%",
                  height: "68%",
                  transform: "translateY(-4%)",
                }}
              />
              <div
                className="absolute h-px w-1/3 bg-[#ff7a59]/75"
                style={{ top: "38%" }}
              />
            </div>
          )}

          {/* Corner handles */}
          <button
            type="button"
            aria-label="Resize top-left corner"
            onPointerDown={(e) => startDrag("nw", e)}
            className="absolute -left-2 -top-2 h-4 w-4 cursor-nwse-resize rounded-sm border-2 border-[#ff7a59] bg-[#fffcf5] shadow"
          />
          <button
            type="button"
            aria-label="Resize top-right corner"
            onPointerDown={(e) => startDrag("ne", e)}
            className="absolute -right-2 -top-2 h-4 w-4 cursor-nesw-resize rounded-sm border-2 border-[#ff7a59] bg-[#fffcf5] shadow"
          />
          <button
            type="button"
            aria-label="Resize bottom-left corner"
            onPointerDown={(e) => startDrag("sw", e)}
            className="absolute -bottom-2 -left-2 h-4 w-4 cursor-nesw-resize rounded-sm border-2 border-[#ff7a59] bg-[#fffcf5] shadow"
          />
          <button
            type="button"
            aria-label="Resize bottom-right corner"
            onPointerDown={(e) => startDrag("se", e)}
            className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-sm border-2 border-[#ff7a59] bg-[#fffcf5] shadow"
          />

          {/* Edge handles */}
          <button
            type="button"
            aria-label="Resize top edge"
            onPointerDown={(e) => startDrag("n", e)}
            className="absolute -top-1.5 left-1/2 h-2.5 w-7 -translate-x-1/2 cursor-ns-resize rounded-full border border-[#ff7a59] bg-[#fffcf5]/95 shadow"
          />
          <button
            type="button"
            aria-label="Resize bottom edge"
            onPointerDown={(e) => startDrag("s", e)}
            className="absolute -bottom-1.5 left-1/2 h-2.5 w-7 -translate-x-1/2 cursor-ns-resize rounded-full border border-[#ff7a59] bg-[#fffcf5]/95 shadow"
          />
          <button
            type="button"
            aria-label="Resize left edge"
            onPointerDown={(e) => startDrag("w", e)}
            className="absolute -left-1.5 top-1/2 h-7 w-2.5 -translate-y-1/2 cursor-ew-resize rounded-full border border-[#ff7a59] bg-[#fffcf5]/95 shadow"
          />
          <button
            type="button"
            aria-label="Resize right edge"
            onPointerDown={(e) => startDrag("e", e)}
            className="absolute -right-1.5 top-1/2 h-7 w-2.5 -translate-y-1/2 cursor-ew-resize rounded-full border border-[#ff7a59] bg-[#fffcf5]/95 shadow"
          />
        </div>
      </div>
    </div>
  );
}