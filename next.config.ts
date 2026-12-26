import type { NextConfig } from "next";

// Static export: the `out/` folder is served as-is by any static host and is the
// Capacitor `webDir`. Cache Components / Partial Prefetching are not supported
// with `output: 'export'`, so they stay off.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // No image server in a static export: pre-sized copies picked by a custom loader.
  // Widths match the generated variants (scripts/image-variants.py) + the 640px originals.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    imageSizes: [160, 320, 480],
    deviceSizes: [640],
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
