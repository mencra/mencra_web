import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MenCra", short_name: "MenCra", start_url: "/dashboard", display: "standalone",
    background_color: "#ffffff", theme_color: "#4a3aff",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  };
}
