export const SITE_NAME = "SnapResize";
export const SITE_TAGLINE = "Free Online Photo Resizer, Cropper & KB Compressor";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://snapresize.vercel.app"
).replace(/\/+$/, "");

export const SITE_DESCRIPTION =
  "Resize, crop, and compress photos online for free. Set exact px, cm, mm, or inch dimensions, hit strict 20 KB–200 KB limits, embed real 200/300 DPI metadata, clean signatures, add name & date stamps, or export PDF. 100% private — files never leave your browser.";