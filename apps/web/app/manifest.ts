import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Exam Prep",
    short_name: "Exam Prep",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFA",
    theme_color: "#3730A3",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
