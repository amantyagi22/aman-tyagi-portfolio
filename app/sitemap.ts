import type { MetadataRoute } from "next";
import { links } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: links.site }];
}
