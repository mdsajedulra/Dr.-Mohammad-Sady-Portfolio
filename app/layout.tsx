import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource-variable/inter";
import "@fontsource/noto-serif-sc/500.css";
import "@fontsource/noto-serif-sc/700.css";
import "@fontsource/noto-serif-bengali/400.css";
import "@fontsource/noto-serif-bengali/600.css";
import "./globals.css";
import { getLang, htmlLang } from "@/lib/i18n";
import { getSettings, mediaUrl } from "@/lib/content";

export const dynamic = "force-dynamic";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const s = await getSettings();
    const title = String(s.seo_title || s.name || "Portfolio");
    const description = String(s.seo_description || s.summary || "");
    const og = mediaUrl(s.og_image) || mediaUrl(s.photo);
    return {
      metadataBase: new URL(SITE),
      title: { default: title, template: `%s · ${String(s.name || "")}` },
      description,
      openGraph: { title, description, type: "profile", images: og ? [og] : undefined },
      twitter: { card: "summary_large_image", title, description },
    };
  } catch {
    return { title: "Portfolio" };
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={htmlLang(lang)}>
      <body>{children}</body>
    </html>
  );
}
