import type { MetadataRoute } from "next";

// Makes the site installable ("Add to Home screen" / "Install app"): it opens in its own window without the browser bar.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BSSC - Binus Square Student Committee",
    short_name: "BSSC",
    description: "BSSC internal workspace: events, tickets, tasks and schedule.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#593883",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
