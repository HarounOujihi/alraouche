import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Al Raouche · الروشة",
    short_name: "Al Raouche",
    description: "Restaurant libanais à Sousse · Lebanese restaurant in Sousse · مطعم لبناني في سوسة",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f0e3",
    theme_color: "#3a2426",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
