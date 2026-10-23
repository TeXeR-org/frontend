import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// Served same-origin at /manifest.webmanifest and linked automatically. The old absolute https://texer.org/site.webmanifest link pointed at a file that never existed, and on localhost the CSP blocked it.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/dashboard",
    display: "standalone",
    // The dark ground the app icons stand on.
    background_color: "#0b0b0b",
    theme_color: "#0b0b0b",
    // The app icons from the brand files: the wordmark on the rounded tile, and on the square tile for Android's maskable shape.
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
