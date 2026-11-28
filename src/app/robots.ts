import type { MetadataRoute } from "next";

// Design preview: block crawling until content is verified and the site is approved to go live.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
