/* Canonical origin for absolute URLs (metadata, sitemap, robots). The Vercel
   deployment is the live site today; when the programme moves to its own
   domain (e.g. cosm.ihu.gr), set NEXT_PUBLIC_SITE_URL there instead of
   touching code. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://kosmitologia.vercel.app";

/* Share metadata for a page (Βήμα 9): its own title and description on
   Viber / Facebook / LinkedIn, instead of the home page's. The image comes
   from the route's opengraph-image.jpg (photo + title, «1»). */
export function pageShare(title: string, description: string, path: string) {
  const full = `${title} | ΠΜΣ Κοσμητολογία`;
  return {
    openGraph: {
      title: full,
      description,
      url: path,
      siteName: "ΠΜΣ Κοσμητολογία",
      locale: "el_GR",
      type: "website" as const,
    },
    twitter: { card: "summary_large_image" as const, title: full, description },
  };
}
