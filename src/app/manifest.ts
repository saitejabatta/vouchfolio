import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vouchfolio: Sai Teja Batta",
    short_name: "Vouchfolio",
    description:
      "A machine learning portfolio where every claim comes with a source.",
    start_url: "/",
    display: "standalone",
    background_color: "#e9eeea",
    theme_color: "#e9eeea",
    orientation: "portrait-primary",
    categories: ["portfolio", "productivity", "developer"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
