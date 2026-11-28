import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Egosa Legal PLLC | Business & Personal Law",
    short_name: "Egosa Legal",
    description:
      "Business & Personal Counsel With Clarity. Strategic legal representation and 24/7 virtual legal intake in San Antonio, Texas.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F5",
    theme_color: "#080E1A",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
