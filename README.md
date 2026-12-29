# SnapResize — Free Online Photo Resizer, Cropper & KB Compressor

**Live App:** [https://snapresize.vercel.app](https://snapresize.vercel.app)

A fast, **100% client-side** image resizer, cropper, and KB compressor built with **Next.js 16 (App Router)**, **TypeScript**, and **Tailwind CSS v4**. Designed for both everyday photo resizing and strict government/exam portal upload requirements — every operation runs locally in the browser, so sensitive photos and ID documents never leave your device.

---

## Features

- **100% Private (Zero Uploads):** All cropping, resizing, DPI metadata embedding, signature cleaning, compression, and PDF export run locally using HTML5 Canvas.
- **Interactive Cropper:** Drag-to-move with 8 resize handles (corners & edges), freeform or locked aspect ratios, `±90°` rotation, horizontal/vertical flip, fine straighten slider (`-15°` to `+15°`), rule-of-thirds grid, and passport face-alignment oval guide.
- **Resize by Exact Units:** Set exact dimensions in `px`, `cm`, `mm`, or `in` with aspect-ratio lock, **Fill (Cover)** vs. **Fit Inside (Contain)** modes, and background fill swatches (including transparent for PNG/WebP).
- **Exact KB Target Compression:** Binary-search quality tuning hits strict min/max KB targets (e.g., `10–20 KB`, `20–50 KB`, `≤ 50 KB`, `≤ 200 KB`) while preserving maximum sharpness, plus optional auto-scale down.
- **Genuine DPI Metadata & PDF Export:** Directly writes JFIF `APP0` DPI headers (JPEG) and `pHYs` chunks with CRC32 (PNG) at `96`, `150`, `200`, `300`, or custom DPI — or exports a physically sized PDF (via lazily loaded `jspdf`).
- **Photo & Signature Extras:**
  - **Name & Date Stamp** bar for exam photographs (SSC / UPSC / NEET)
  - **Signature Clean** white-background threshold boost to remove paper shadows and sharpen ink
  - Grayscale / B&W, brightness, and contrast controls
- **Theme Support:** Defaults to **Light Mode** with a cohesive 3-color palette (`#23452f` Forest Green, `#f5eddc` Warm Cream, `#ff7a59` Coral) and includes a persisted **Dark / Light** mode toggle.
- **SEO & Speed:** Statically prerendered (`○`) routes, zero-JS FAQ accordion and preset reference table, `robots.txt`, `sitemap.xml`, PWA `manifest.webmanifest`, generated favicons & OpenGraph image, JSON-LD structured data (`WebApplication`, `HowTo`, `FAQPage`), and security headers.

---

## Built-in Presets

| Preset | Dimensions | DPI | Target Size | Format |
|--------|------------|-----|-------------|--------|
| Indian Passport Photo | `3.5 × 4.5 cm` | `200` | `10–50 KB` | JPEG |
| SSC Photo (CGL / CHSL / MTS) | `3.5 × 4.5 cm` | `200` | `20–50 KB` | JPEG |
| UPSC / IAS Photo | `500 × 500 px` | `200` | `20–300 KB` | JPEG |
| NEET / JEE Main Photo | `3.5 × 4.5 cm` | `200` | `10–200 KB` | JPEG |
| PAN Card Photo (NSDL / UTI) | `2.5 × 3.5 cm` | `200` | `5–50 KB` | JPEG |
| SSC / UPSC Signature | `4 × 2 cm` | `200` | `10–20 KB` | JPEG |
| PAN Card Signature | `4.5 × 2 cm` | `200` | `5–50 KB` | JPEG |
| Left Thumb Impression | `240 × 240 px` | `200` | `10–50 KB` | JPEG |
| ID / Document Scan (A4) | `1200 × 1600 px` | `150` | `≤ 200 KB` | JPEG |
| US Visa / Passport (2×2 in) | `2 × 2 in` | `300` | `20–240 KB` | JPEG |
| Custom Size | Any | `72–600` | Optional | JPEG / PNG / WebP / PDF |

> Specs can change — always verify final requirements on the official portal notification.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **PDF Export:** `jspdf` (dynamically imported only when exporting PDF)
- **Fonts:** `Inter` & `JetBrains Mono` via `next/font/google`
- **Hosting:** Vercel (static edge delivery)

---

## Project Structure

```text
src/
├── app/
│   ├── apple-icon.tsx        # Generated 180×180 Apple touch icon
│   ├── globals.css           # Tailwind v4 theme tokens & custom controls
│   ├── icon.tsx              # Generated 32×32 PNG favicon
│   ├── layout.tsx            # Fonts, SEO metadata, theme bootstrap script
│   ├── manifest.ts           # PWA web manifest
│   ├── opengraph-image.tsx   # Generated 1200×630 social preview card
│   ├── page.tsx              # Home page, JSON-LD, preset table & FAQ
│   ├── robots.ts             # robots.txt
│   └── sitemap.ts            # sitemap.xml
├── components/
│   ├── ControlTabs.tsx       # Crop, Resize, Size & Format, Extras tabs
│   ├── Dropzone.tsx          # Drag-drop, browse, Ctrl+V paste, sample image
│   ├── GovPicStudio.tsx      # Main client-side editor orchestrator
│   ├── ImageCropper.tsx      # Pointer/touch interactive crop canvas
│   ├── PresetBar.tsx         # Filterable quick portal presets
│   ├── PreviewPanel.tsx      # After/Before preview, spec badges & download
│   └── ThemeToggle.tsx       # Light/Dark mode toggle
└── lib/
    ├── dpi.ts                # Binary JFIF (JPEG) & pHYs (PNG) DPI writers
    ├── imageProcessor.ts     # Canvas transform, filter, stamp & KB search
    ├── presets.ts            # Portal presets, units & formatting helpers
    └── siteConfig.ts         # Site name, description & canonical URL
```

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. Click **Try Sample Portrait** to test instantly without uploading a file.

### Production Build

```bash
npm run build
npm run start
```

---

## Auto-Deploy with GitHub & Vercel

1. Push this repository to GitHub (`main` branch).
2. In Vercel, open your **snapresize** project → **Settings → Git** and connect the GitHub repository.
3. Every push to `main` automatically builds and deploys to production (`https://snapresize.vercel.app`), and pull requests get preview deployments automatically.
4. *(Optional)* Set `NEXT_PUBLIC_SITE_URL` in Vercel environment variables if you attach a custom domain so canonical URLs, `sitemap.xml`, and `robots.txt` match your custom domain.

---

## License

Private / Unlicensed — update as needed before open-sourcing.