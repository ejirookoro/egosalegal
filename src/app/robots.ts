import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const domain = process.env.domain || "egosalegal.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/privacy", "/disclaimer"],
        disallow: ["/admin", "/api/", "/embed"],
      },
    ],
    sitemap: `https://${domain}/sitemap.xml`,
  };
}
