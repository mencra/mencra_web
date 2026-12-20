import type { Metadata } from "next";
import { BRAND } from "./brand";

/** Title, description, canonical address and share card for one public page. Next replaces (does not merge) openGraph, so the image is repeated here. */
export function pageMeta(title: string, description: string, path: string): Metadata {
  // A title that already names the brand ("MenCra Pricing: ...", "... | MenCra") is used as written; otherwise the layout adds " · MenCra".
  const hasBrand = title.includes(BRAND.name);
  const full = hasBrand ? title : `${title} · ${BRAND.name}`;
  const images = [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: `${BRAND.name}: ${BRAND.tagline}` }];
  return {
    title: hasBrand ? { absolute: title } : title,
    description,
    alternates: { canonical: path, languages: { en: path, "x-default": path } },
    openGraph: { type: "website", locale: "en_US", siteName: BRAND.name, url: path, title: full, description, images },
    twitter: { card: "summary_large_image", title: full, description, images: images.map((i) => i.url) },
  };
}
