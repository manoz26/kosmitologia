import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Empty photo frames (src/data/photos.ts) show on the dev server and on
     Vercel previews, never on the production site. */
  env: {
    NEXT_PUBLIC_SHOW_EMPTY_SLOTS: process.env.VERCEL_ENV === "production" ? "0" : "1",
  },
  /* AVIF first (about a fifth lighter than WebP for these photos), WebP for
     browsers without it (Βήμα 9). */
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /* Pages merged in the 5-page architecture (docs/protasi-anadiamorfosis.md,
     Αλλαγή 1): the old URLs keep working and land on the new section. */
  async redirects() {
    return [
      { source: "/didaskotes", destination: "/sxetika#didaskontes", permanent: true },
      { source: "/karieres", destination: "/programma#karieres", permanent: true },
      { source: "/ergastiria", destination: "/sxetika#ergastiria", permanent: true },
      /* The /light drafts (approved 07/07/2026) became the site itself and
         were removed in Βήμα 9; old links land on the same page. */
      { source: "/light", destination: "/", permanent: true },
      { source: "/light/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
