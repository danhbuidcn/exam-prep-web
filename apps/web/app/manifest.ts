import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Exam Prep",
    short_name: "Exam Prep",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFA",
    theme_color: "#0F766E",
  };
}
