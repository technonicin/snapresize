"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Crop, Grid3X3, ScanFace } from "lucide-react";
import {
  CROP_RATIOS,
  DimensionUnit,
  OutputFormat,
  PORTAL_PRESETS,
  PortalPreset,
  PresetCategory,
  fromPixels,
  toPixels,
} from "@/lib/presets";
import {
  CropRect,
  ProcessResult,
  generateSamplePortraitDataUrl,
  processImage,
} from "@/lib/imageProcessor";
import { PresetBar } from "./PresetBar";
import { Dropzone } from "./Dropzone";
import { ImageCropper } from "./ImageCropper";
import { ControlTabs, EditorTab } from "./ControlTabs";
import { PreviewPanel } from "./PreviewPanel";

function computeCenteredCrop(
  imgW: number,
  imgH: number,
  targetRatio: number
): CropRect {
  const imgRatio = imgW / imgH;
  if (Math.abs(imgRatio - targetRatio) < 0.005) {
    return { x: 0, y: 0, width: 1, height: 1 };
  }
  if (imgRatio > targetRatio) {
    const w = targetRatio / imgRatio;
    return { x: (1 - w) / 2, y: 0, width: w, height: 1 };
  }
  const h = imgRatio / targetRatio;
  return { x: 0, y: Math.max(0, (1 - h) * 0.35), width: 1, height: h };
}

function getTodayFormatted(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function GovPicStudio() {
  const [imageEl, setImageEl] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [originalBytes, setOriginalBytes] = useState<number>(0);

  const [presetCategory, setPresetCategory] = useState<PresetCategory | "all">("all");
  const [activePresetId, setActivePresetId] = useState<string>("india-passport");

  const [widthVal, setWidthVal] = useState<number>(3.5);
  const [heightVal, setHeightVal] = useState<number>(4.5);
  const [unit, setUnit] = useState<DimensionUnit>("cm");
  const [dpi, setDpi] = useState<number>(200);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [fitMode, setFitMode] = useState<"cover" | "contain">("cover");
  const [backgroundColor, setBackgroundColor] = useState<string>("#ffffff");
  const [transparentBg, setTransparentBg] = useState<boolean>(false);

  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, width: 1, height: 1 });
  const [cropRatioId, setCropRatioId] = useState<string>("target");
  const [rotation, setRotation] = useState<number>(0);
  const [fineAngle, setFineAngle] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showFaceGuide, setShowFaceGuide] = useState<boolean>(true);

  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [enableTargetSize, setEnableTargetSize] = useState<boolean>(true);
  const [minKB, setMinKB] = useState<string>("10");
  const [maxKB, setMaxKB] = useState<string>("50");
  const [quality, setQuality] = useState<number>(92);
  const [autoScaleDown, setAutoScaleDown] = useState<boolean>(false);

  const [grayscale, setGrayscale] = useState<boolean>(false);
  const [signatureClean, setSignatureClean] = useState<boolean>(false);
  const [signatureThreshold, setSignatureThreshold] = useState<number>(175);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [stampEnabled, setStampEnabled] = useState<boolean>(false);
  const [stampName, setStampName] = useState<string>("");
  const [stampDate, setStampDate] = useState<string>(getTodayFormatted());

  const [activeTab, setActiveTab] = useState<EditorTab>("crop");
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const lastPreviewUrlRef = useRef<string | null>(null);
  const processTokenRef = useRef<number>(0);

  const targetWidthPx = useMemo(() => toPixels(widthVal, unit, dpi), [widthVal, unit, dpi]);
  const targetHeightPx = useMemo(() => toPixels(heightVal, unit, dpi), [heightVal, unit, dpi]);

  const effectiveCropAspect = useMemo<number | null>(() => {
    const found = CROP_RATIOS.find((r) => r.id === cropRatioId);
    if (!found) return null;
    if (found.value === -1) return targetWidthPx / targetHeightPx;
    return found.value;
  }, [cropRatioId, targetWidthPx, targetHeightPx]);

  const transformedNaturalSize = useMemo(() => {
    if (!imageEl) return { w: 1, h: 1 };
    const norm = ((rotation % 360) + 360) % 360;
    const swapped = norm === 90 || norm === 270;
    return {
      w: swapped ? imageEl.naturalHeight : imageEl.naturalWidth,
      h: swapped ? imageEl.naturalWidth : imageEl.naturalHeight,
    };
  }, [imageEl, rotation]);

  const applyPreset = useCallback(
    (preset: PortalPreset) => {
      setActivePresetId(preset.id);
      setWidthVal(preset.width);
      setHeightVal(preset.height);
      setUnit(preset.unit);
      setDpi(preset.dpi);
      setFormat(preset.format);
      setBackgroundColor(preset.defaultBackground);
      setTransparentBg(false);
      setShowFaceGuide(Boolean(preset.showFaceGuide));
      setSignatureClean(Boolean(preset.suggestSignatureClean));
      setGrayscale(false);
      setCropRatioId("target");
      setFitMode("cover");

      if (preset.maxKB || preset.minKB) {
        setEnableTargetSize(true);
        setMinKB(preset.minKB ? String(preset.minKB) : "");
        setMaxKB(preset.maxKB ? String(preset.maxKB) : "");
      } else {
        setEnableTargetSize(false);
        setMinKB("");
        setMaxKB("");
      }

      if (imageEl) {
        const pxW = toPixels(preset.width, preset.unit, preset.dpi);
        const pxH = toPixels(preset.height, preset.unit, preset.dpi);
        setCrop(computeCenteredCrop(imageEl.naturalWidth, imageEl.naturalHeight, pxW / pxH));
      }
    },
    [imageEl]
  );

  const loadImageFromUrl = useCallback(
    (url: string, bytes: number, isObjectUrl: boolean) => {
      const img = new Image();
      img.onload = () => {
        if (originalUrl && originalUrl.startsWith("blob:")) {
          URL.revokeObjectURL(originalUrl);
        }
        setOriginalUrl(url);
        setOriginalBytes(bytes);
        setImageEl(img);
        setRotation(0);
        setFineAngle(0);
        setFlipH(false);
        setFlipV(false);

        const pxW = toPixels(widthVal, unit, dpi);
        const pxH = toPixels(heightVal, unit, dpi);
        const ratio =
          cropRatioId === "free" ? null : effectiveCropAspect ?? pxW / pxH;
        setCrop(
          ratio
            ? computeCenteredCrop(img.naturalWidth, img.naturalHeight, ratio)
            : { x: 0, y: 0, width: 1, height: 1 }
        );
      };
      img.onerror = () => {
        if (isObjectUrl) URL.revokeObjectURL(url);
      };
      img.src = url;
    },
    [originalUrl, widthVal, unit, dpi, cropRatioId, effectiveCropAspect]
  );

  const handleFileSelect = useCallback(
    (file: File) => {
      const url = URL.createObjectURL(file);
      loadImageFromUrl(url, file.size, true);
    },
    [loadImageFromUrl]
  );

  const handleUseSample = useCallback(() => {
    const dataUrl = generateSamplePortraitDataUrl();
    const estBytes = Math.round((dataUrl.length * 3) / 4);
    loadImageFromUrl(dataUrl, estBytes, false);
  }, [loadImageFromUrl]);

  const handleReplaceImage = () => {
    if (originalUrl && originalUrl.startsWith("blob:")) {
      URL.revokeObjectURL(originalUrl);
    }
    if (lastPreviewUrlRef.current) {
      URL.revokeObjectURL(lastPreviewUrlRef.current);
      lastPreviewUrlRef.current = null;
    }
    setImageEl(null);
    setOriginalUrl("");
    setOriginalBytes(0);
    setResult(null);
  };

  useEffect(() => {
    return () => {
      if (lastPreviewUrlRef.current) URL.revokeObjectURL(lastPreviewUrlRef.current);
    };
  }, []);

  useEffect(() => {
    if (!imageEl) return;
    const token = ++processTokenRef.current;
    setProcessing(true);

    const parsedMin = minKB.trim() ? Math.max(1, Number(minKB)) : undefined;
    const parsedMax = maxKB.trim() ? Math.max(1, Number(maxKB)) : undefined;

    const timer = setTimeout(async () => {
      try {
        const res = await processImage(imageEl, {
          targetWidthPx,
          targetHeightPx,
          dpi,
          format,
          fitMode,
          backgroundColor,
          transparentBg,
          rotation,
          fineAngle,
          flipH,
          flipV,
          crop,
          grayscale,
          signatureClean,
          signatureThreshold,
          brightness,
          contrast,
          stampEnabled,
          stampName,
          stampDate,
          enableTargetSize,
          minKB: parsedMin && Number.isFinite(parsedMin) ? parsedMin : undefined,
          maxKB: parsedMax && Number.isFinite(parsedMax) ? parsedMax : undefined,
          quality,
          autoScaleDown,
        });

        if (token !== processTokenRef.current) {
          URL.revokeObjectURL(res.previewUrl);
          return;
        }
        if (lastPreviewUrlRef.current) {
          URL.revokeObjectURL(lastPreviewUrlRef.current);
        }
        lastPreviewUrlRef.current = res.previewUrl;
        setResult(res);
      } catch (err) {
        console.error("Processing failed:", err);
      } finally {
        if (token === processTokenRef.current) {
          setProcessing(false);
        }
      }
    }, 140);

    return () => clearTimeout(timer);
  }, [
    imageEl,
    targetWidthPx,
    targetHeightPx,
    dpi,
    format,
    fitMode,
    backgroundColor,
    transparentBg,
    rotation,
    fineAngle,
    flipH,
    flipV,
    crop,
    grayscale,
    signatureClean,
    signatureThreshold,
    brightness,
    contrast,
    stampEnabled,
    stampName,
    stampDate,
    enableTargetSize,
    minKB,
    maxKB,
    quality,
    autoScaleDown,
  ]);

  const handleUnitChange = (nextUnit: DimensionUnit) => {
    const pxW = toPixels(widthVal, unit, dpi);
    const pxH = toPixels(heightVal, unit, dpi);
    setUnit(nextUnit);
    setWidthVal(fromPixels(pxW, nextUnit, dpi));
    setHeightVal(fromPixels(pxH, nextUnit, dpi));
  };

  const handleWidthChange = (raw: number) => {
    if (!Number.isFinite(raw) || raw <= 0) return;
    if (lockAspect && widthVal > 0) {
      const ratio = heightVal / widthVal;
      setHeightVal(Number((raw * ratio).toFixed(unit === "px" ? 0 : 2)));
    }
    setWidthVal(raw);
    if (activePresetId !== "custom") setActivePresetId("custom");
  };

  const handleHeightChange = (raw: number) => {
    if (!Number.isFinite(raw) || raw <= 0) return;
    if (lockAspect && heightVal > 0) {
      const ratio = widthVal / heightVal;
      setWidthVal(Number((raw * ratio).toFixed(unit === "px" ? 0 : 2)));
    }
    setHeightVal(raw);
    if (activePresetId !== "custom") setActivePresetId("custom");
  };

  const handleCropRatioSelect = (ratioId: string) => {
    setCropRatioId(ratioId);
    const found = CROP_RATIOS.find((r) => r.id === ratioId);
    if (!found || found.value === null) return;
    const ratio = found.value === -1 ? targetWidthPx / targetHeightPx : found.value;
    setCrop(computeCenteredCrop(transformedNaturalSize.w, transformedNaturalSize.h, ratio));
  };

  const handleRotate = (delta: number) => {
    setRotation((prev) => (prev + delta + 360) % 360);
    setCrop({ x: 0, y: 0, width: 1, height: 1 });
  };

  const parsedMinKB = minKB.trim() ? Number(minKB) : undefined;
  const parsedMaxKB = maxKB.trim() ? Number(maxKB) : undefined;

  return (
    <section className="space-y-6">
      <PresetBar
        presetCategory={presetCategory}
        onCategoryChange={setPresetCategory}
        activePresetId={activePresetId}
        onSelectPreset={applyPreset}
      />

      {!imageEl ? (
        <Dropzone onFileSelect={handleFileSelect} onUseSample={handleUseSample} />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7 xl:col-span-8">
            <div className="rounded-2xl border border-[#d9cbb0] bg-[#fffcf5] p-3 shadow-sm sm:p-4 dark:border-[#2a4a35] dark:bg-[#172c1e]">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#23452f]/80 dark:text-[#f5eddc]/80">
                  <Crop className="h-4 w-4 text-[#ff7a59]" />
                  Drag box or handles to crop
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowGrid((g) => !g)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition ${
                      showGrid
                        ? "bg-[#ff7a59]/15 text-[#23452f] dark:bg-[#23452f] dark:text-[#ff7a59]"
                        : "bg-[#ebe1cc] text-[#23452f]/75 dark:bg-[#1e3a28] dark:text-[#f5eddc]/70"
                    }`}
                  >
                    <Grid3X3 className="h-3.5 w-3.5" />
                    Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFaceGuide((g) => !g)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition ${
                      showFaceGuide
                        ? "bg-[#23452f] text-[#f5eddc] dark:bg-[#23452f] dark:text-[#86d4a2]"
                        : "bg-[#ebe1cc] text-[#23452f]/75 dark:bg-[#1e3a28] dark:text-[#f5eddc]/70"
                    }`}
                  >
                    <ScanFace className="h-3.5 w-3.5" />
                    Face Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCrop(
                        effectiveCropAspect
                          ? computeCenteredCrop(
                              transformedNaturalSize.w,
                              transformedNaturalSize.h,
                              effectiveCropAspect
                            )
                          : { x: 0, y: 0, width: 1, height: 1 }
                      );
                    }}
                    className="rounded-lg bg-[#ebe1cc] px-2 py-1 text-xs font-medium text-[#23452f] hover:bg-[#e0d2b6] dark:bg-[#1e3a28] dark:text-[#f5eddc] dark:hover:bg-[#284d35]"
                  >
                    Reset Crop
                  </button>
                </div>
              </div>

              <ImageCropper
                image={imageEl}
                crop={crop}
                onCropChange={setCrop}
                aspectRatio={effectiveCropAspect}
                rotation={rotation}
                fineAngle={fineAngle}
                flipH={flipH}
                flipV={flipV}
                showFaceGuide={showFaceGuide}
                showGrid={showGrid}
                grayscale={grayscale || signatureClean}
                brightness={brightness}
                contrast={contrast}
              />
            </div>

            <ControlTabs
              activeTab={activeTab}
              onTabChange={setActiveTab}
              cropRatioId={cropRatioId}
              onCropRatioSelect={handleCropRatioSelect}
              onRotate={handleRotate}
              flipH={flipH}
              onFlipH={() => setFlipH((v) => !v)}
              flipV={flipV}
              onFlipV={() => setFlipV((v) => !v)}
              fineAngle={fineAngle}
              onFineAngle={setFineAngle}
              widthVal={widthVal}
              heightVal={heightVal}
              unit={unit}
              dpi={dpi}
              lockAspect={lockAspect}
              targetWidthPx={targetWidthPx}
              targetHeightPx={targetHeightPx}
              fitMode={fitMode}
              backgroundColor={backgroundColor}
              transparentBg={transparentBg}
              onWidthChange={handleWidthChange}
              onHeightChange={handleHeightChange}
              onUnitChange={handleUnitChange}
              onDpiChange={setDpi}
              onToggleLockAspect={() => setLockAspect((v) => !v)}
              onFitModeChange={setFitMode}
              onBackgroundChange={(color, transparent) => {
                setBackgroundColor(color);
                setTransparentBg(transparent);
              }}
              format={format}
              enableTargetSize={enableTargetSize}
              minKB={minKB}
              maxKB={maxKB}
              quality={quality}
              autoScaleDown={autoScaleDown}
              onFormatChange={(fmt) => {
                setFormat(fmt);
                if (fmt === "image/jpeg" || fmt === "application/pdf") {
                  setTransparentBg(false);
                }
              }}
              onToggleTargetSize={setEnableTargetSize}
              onMinKBChange={setMinKB}
              onMaxKBChange={setMaxKB}
              onQualityChange={setQuality}
              onAutoScaleChange={setAutoScaleDown}
              stampEnabled={stampEnabled}
              stampName={stampName}
              stampDate={stampDate}
              signatureClean={signatureClean}
              signatureThreshold={signatureThreshold}
              grayscale={grayscale}
              brightness={brightness}
              contrast={contrast}
              onStampEnabled={setStampEnabled}
              onStampName={setStampName}
              onStampDate={setStampDate}
              onSetTodayDate={() => setStampDate(getTodayFormatted())}
              onSignatureClean={setSignatureClean}
              onSignatureThreshold={setSignatureThreshold}
              onGrayscale={setGrayscale}
              onBrightness={setBrightness}
              onContrast={setContrast}
              onResetAdjustments={() => {
                setBrightness(100);
                setContrast(100);
                setGrayscale(false);
                setSignatureClean(false);
              }}
            />
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <div className="lg:sticky lg:top-20">
              <PreviewPanel
                originalUrl={originalUrl}
                originalBytes={originalBytes}
                originalWidth={imageEl.naturalWidth}
                originalHeight={imageEl.naturalHeight}
                result={result}
                processing={processing}
                format={format}
                dpi={dpi}
                unit={unit}
                targetMinKB={enableTargetSize ? parsedMinKB : undefined}
                targetMaxKB={enableTargetSize ? parsedMaxKB : undefined}
                enableTargetSize={enableTargetSize}
                presetId={activePresetId}
                onReplaceImage={handleReplaceImage}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}