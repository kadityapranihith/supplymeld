import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SupplyMeld — Local Distributor & Retailer Orders",
    short_name: "SupplyMeld",
    description:
      "Simple ordering app for local distributors and retailers. Place orders, confirm amounts, and track delivery & payment status.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0f766e",
    icons: [
      {
        src: "/supplymeld-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/supplymeld-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
