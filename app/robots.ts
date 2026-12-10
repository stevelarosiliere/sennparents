import type { MetadataRoute } from "next";

/* Public pages are open to every crawler, AI answer engines included.
   Staff and account pages stay out of search. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/login",
          "/signup",
          "/pending",
          "/preferences",
          "/es/preferences",
        ],
      },
    ],
    sitemap: "https://sennparents.com/sitemap.xml",
    host: "https://sennparents.com",
  };
}
