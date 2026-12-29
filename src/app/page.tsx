import {
  Camera,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Gauge,
  Lock,
  PenTool,
  ShieldCheck,
} from "lucide-react";
import { GovPicStudio } from "@/components/GovPicStudio";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PORTAL_PRESETS, formatLabel } from "@/lib/presets";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/siteConfig";

const FEATURES = [
  {
    icon: Lock,
    title: "100% Private (No Uploads)",
    desc: "Every crop, resize, DPI update, and KB compression runs inside your browser. Sensitive IDs and photos never touch a server.",
  },
  {
    icon: Gauge,
    title: "Exact KB Target Compression",
    desc: "Automatic binary-search quality tuning hits strict upload limits like 10–20 KB or ≤ 50 KB while preserving the sharpest possible output.",
  },
  {
    icon: FileCheck2,
    title: "True DPI Metadata & PDF",
    desc: "Embeds real JFIF (JPEG) and pHYs (PNG) DPI tags at 200 or 300 DPI — or export directly to a properly sized PDF.",
  },
  {
    icon: PenTool,
    title: "Signature Clean & Name Stamp",
    desc: "Remove shadows from scanned signatures with white-background boost, or add a neat Name & Date bar required by exam portals.",
  },
];

const FAQS = [
  {
    q: "How do I resize a photo to exact pixels, cm, mm, or inches?",
    a: "Upload or paste your image, open the Resize tab, select your unit (px, cm, mm, or in), enter the exact width and height, and set the DPI. SnapResize automatically calculates the exact pixel dimensions and updates the preview live.",
  },
  {
    q: "How do I compress a photo to 20 KB, 50 KB, or 100 KB?",
    a: "Open the Size & Format tab, enable 'Compress to Exact KB Limit', and pick a quick chip (such as 10–20 KB, 20–50 KB, or ≤ 50 KB) or type your own min/max limit. SnapResize tunes JPEG or WebP quality automatically to hit the highest quality within that limit.",
  },
  {
    q: "Can I resize photos for Passport, SSC, UPSC, NEET, JEE, or PAN Card?",
    a: "Yes. Click any Quick Portal Preset at the top — Passport (3.5×4.5 cm), SSC Photo & Signature, UPSC Photo, NEET/JEE Photo, PAN Card Photo & Signature (200 DPI), Left Thumb Impression, ID/Document Scan, or US 2×2 in — to load the dimensions, DPI, format, and KB limits in one click.",
  },
  {
    q: "Does SnapResize upload my photos or ID documents to a server?",
    a: "No. All cropping, resizing, DPI metadata injection, signature cleaning, compression, and PDF export run 100% locally in your browser. Your files never leave your device.",
  },
  {
    q: "How do I clean a scanned signature or add Name & Date on a photo?",
    a: "Open the Extras tab. Turn on 'Signature Clean' to remove paper shadows and boost white backgrounds, or enable 'Name & Date Stamp' to add a crisp label strip underneath exam photographs.",
  },
  {
    q: "Can I change image DPI to 200 or 300 DPI for government portals?",
    a: "Yes. Select 200 or 300 DPI in the Resize tab (or enter a custom value from 72 to 600). SnapResize writes genuine JFIF APP0 DPI headers for JPEG and pHYs chunks for PNG files so portal validators read the exact DPI.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript and HTML5 Canvas",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Freeform and fixed aspect-ratio image cropping",
        "Resize photos by px, cm, mm, or inches",
        "Compress images to exact KB limits (10KB, 20KB, 50KB, 100KB, 200KB)",
        "Embed real 200 and 300 DPI metadata in JPEG and PNG",
        "Government exam & passport presets (India & US)",
        "Signature white-background cleaner",
        "Name and date stamp bar for exam photos",
        "Export as JPEG, PNG, WebP, or PDF",
        "100% client-side privacy with zero uploads",
      ],
    },
    {
      "@type": "HowTo",
      name: "How to Resize and Compress a Photo Online",
      description:
        "Resize, crop, set DPI, and compress any photo or signature to exact KB limits in your browser.",
      step: [
        {
          "@type": "HowToStep",
          name: "Select a preset or custom size",
          text: "Pick a Quick Portal Preset like Passport, SSC, UPSC, PAN, Signature, or US 2×2 in — or customize width, height, unit, and DPI.",
        },
        {
          "@type": "HowToStep",
          name: "Upload and crop your image",
          text: "Drag & drop, choose a file, or press Ctrl+V to paste. Drag the crop box or handles to frame your face or signature.",
        },
        {
          "@type": "HowToStep",
          name: "Adjust KB target and download",
          text: "Set your exact min/max KB limit, optionally clean signatures or add a Name & Date stamp, then download JPEG, PNG, WebP, or PDF.",
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

const tablePresets = PORTAL_PRESETS.filter((p) => p.id !== "custom");

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#d9cbb0] bg-[#f5eddc]/90 backdrop-blur-md dark:border-[#2a4a35] dark:bg-[#102016]/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#23452f] text-[#f5eddc] shadow-sm ring-2 ring-[#ff7a59]/30 dark:bg-[#ff7a59] dark:text-[#102016] dark:ring-[#f5eddc]/20">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold leading-none tracking-tight text-[#23452f] dark:text-[#f5eddc]">
                {SITE_NAME}
              </span>
              <span className="mt-0.5 block text-[11px] font-medium text-[#23452f]/70 dark:text-[#f5eddc]/65">
                Photo Resizer &amp; Cropper
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#23452f]/20 bg-[#23452f]/10 px-3 py-1 text-xs font-medium text-[#23452f] sm:inline-flex dark:border-[#ff7a59]/35 dark:bg-[#23452f]/80 dark:text-[#f5eddc]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#ff7a59]" />
              Client-Side Privacy
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {/* Hero */}
        <div className="mb-8 text-center">
          <h1 className="mx-auto max-w-4xl text-3xl font-bold tracking-tight text-[#23452f] sm:text-4xl dark:text-[#f5eddc]">
            Free Online Photo Resizer, Cropper &amp;{" "}
            <span className="whitespace-nowrap text-[#ff7a59]">
              KB Compressor
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#23452f]/80 sm:text-base dark:text-[#f5eddc]/75">
            Resize passport photos, signatures, exam forms, and everyday images to exact{" "}
            <span className="whitespace-nowrap font-mono font-semibold text-[#23452f] dark:text-[#f5eddc]">
              px / cm / mm / in
            </span>
            ,{" "}
            <span className="font-mono font-semibold text-[#23452f] dark:text-[#f5eddc]">
              DPI
            </span>
            , and{" "}
            <span className="font-mono font-semibold text-[#23452f] dark:text-[#f5eddc]">
              KB
            </span>{" "}
            limits — 100% private in your browser.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs font-medium text-[#23452f]/75 dark:text-[#f5eddc]/75">
            {[
              "Crop & Straighten",
              "Exact KB Limits",
              "Name & Date Stamp",
              "Signature Clean",
              "PDF Export",
            ].map((item) => (
              <span key={item} className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#ff7a59]" />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Studio */}
        <GovPicStudio />

        {/* Feature Highlights */}
        <section
          aria-label="Key features"
          className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#d9cbb0] bg-[#fffcf5] p-5 shadow-xs dark:border-[#2a4a35] dark:bg-[#172c1e]"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#23452f] text-[#f5eddc] dark:bg-[#23452f] dark:text-[#ff7a59]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-sm font-semibold text-[#23452f] dark:text-[#f5eddc]">
                {title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#23452f]/75 dark:text-[#f5eddc]/70">
                {desc}
              </p>
            </div>
          ))}
        </section>

        {/* SEO Reference Table: Supported Portal Photo & Signature Sizes */}
        <section
          aria-labelledby="sizes-heading"
          className="mt-16 rounded-2xl border border-[#d9cbb0] bg-[#fffcf5] p-5 shadow-xs sm:p-6 dark:border-[#2a4a35] dark:bg-[#172c1e]"
        >
          <h2
            id="sizes-heading"
            className="text-lg font-bold tracking-tight text-[#23452f] dark:text-[#f5eddc]"
          >
            Common Photo, Signature &amp; Document Size Presets
          </h2>
          <p className="mt-1 text-xs text-[#23452f]/75 sm:text-sm dark:text-[#f5eddc]/70">
            Click any preset above the uploader to apply these dimensions, DPI, and KB limits automatically.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#d9cbb0] text-[#23452f]/70 dark:border-[#2a4a35] dark:text-[#f5eddc]/70">
                  <th className="py-2.5 pr-4 font-semibold">Preset</th>
                  <th className="py-2.5 pr-4 font-semibold">Dimensions</th>
                  <th className="py-2.5 pr-4 font-semibold">DPI</th>
                  <th className="py-2.5 pr-4 font-semibold">Target Size</th>
                  <th className="py-2.5 font-semibold">Format</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebe1cc] dark:divide-[#243f2d]">
                {tablePresets.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-medium text-[#23452f] dark:text-[#f5eddc]">
                      {p.name}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[#23452f]/80 dark:text-[#f5eddc]/80">
                      {p.width} × {p.height} {p.unit}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[#23452f]/80 dark:text-[#f5eddc]/80">
                      {p.dpi} DPI
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[#23452f]/80 dark:text-[#f5eddc]/80">
                      {p.minKB && p.maxKB
                        ? `${p.minKB}–${p.maxKB} KB`
                        : p.maxKB
                        ? `≤ ${p.maxKB} KB`
                        : "Custom"}
                    </td>
                    <td className="py-2.5 font-mono text-[#23452f]/80 dark:text-[#f5eddc]/80">
                      {formatLabel(p.format)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Zero-JS FAQ Accordion */}
        <section aria-labelledby="faq-heading" className="mx-auto mt-16 max-w-3xl">
          <h2
            id="faq-heading"
            className="mb-5 text-center text-xl font-bold tracking-tight text-[#23452f] dark:text-[#f5eddc]"
          >
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-[#d9cbb0] bg-[#fffcf5] px-5 py-3.5 transition dark:border-[#2a4a35] dark:bg-[#172c1e]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[#23452f] dark:text-[#f5eddc]">
                  <span>{faq.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#ff7a59] transition-transform duration-150 group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-xs leading-relaxed text-[#23452f]/80 sm:text-sm dark:text-[#f5eddc]/75">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-14 border-t border-[#d9cbb0] bg-[#fffcf5] py-6 dark:border-[#2a4a35] dark:bg-[#102016]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-[#23452f]/70 sm:flex-row sm:px-6 dark:text-[#f5eddc]/65">
          <p>
            <strong className="font-semibold text-[#23452f] dark:text-[#f5eddc]">
              {SITE_NAME}
            </strong>{" "}
            — Free photo resizer, cropper &amp; KB compressor. Everything runs locally on your device.
          </p>
          <p>
            Always double-check final dimensions &amp; KB limits on the official portal.
          </p>
        </div>
      </footer>
    </div>
  );
}