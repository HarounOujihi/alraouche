import type { NextConfig } from "next";
import { MEDIA_HOST } from "./src/lib/media";

// Pages are rendered on the server from the Sawi gateway and cached (ISR, see CATALOG_REVALIDATE).
// The Capacitor app loads the deployed site, so no static export is needed.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Same URLs as the former static export: `/fr/menu/`.
  trailingSlash: true,
  images: {
    // Catalogue photos live in the media bucket; the originals are 640 px WebP.
    remotePatterns: [new URL(`${MEDIA_HOST}/**`)],
    formats: ["image/webp"],
    imageSizes: [96, 160, 320, 480],
    deviceSizes: [640],
    qualities: [75],
    // Optimized copies are kept 30 days: upload a replaced photo under a new file name to show it at once.
    minimumCacheTTL: 2592000,
  },
  // The dev badge sits where the mobile tab bar lives.
  devIndicators: false,
  turbopack: {
    // A lockfile in a parent folder would otherwise be taken as the workspace root.
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
