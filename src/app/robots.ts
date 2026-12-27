import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/landing-content";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/register"],
        disallow: [
          "/api/",
          "/home",
          "/add",
          "/stats",
          "/assets",
          "/markets",
          "/installments",
          "/loans",
          "/bank-accounts",
          "/debts",
          "/profile",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
