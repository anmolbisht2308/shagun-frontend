import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** The marketing pages are public. The family's tools and guests' personal invitations stay out of search. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/app", "/i/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
