import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Static list of the public pages; reads no data (REQ-CORE-007).
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/` }, { url: `${SITE_URL}/catalog` }];
}
