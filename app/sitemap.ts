import type { MetadataRoute } from "next";
import { bookSlug, getEntries } from "@/lib/content";

export const dynamic = "force-dynamic";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const books = await getEntries("books").catch(() => []);
  return [
    { url: SITE, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/books`, changeFrequency: "monthly", priority: 0.8 },
    ...books.map((b) => ({ url: `${SITE}/books/${bookSlug(b)}`, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
