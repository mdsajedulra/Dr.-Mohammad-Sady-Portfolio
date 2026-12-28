import { isLang } from "@/lib/i18n-langs";

// Sets the visitor's language and sends them back to the page they were on.
// The redirect uses a relative address: behind the hosting proxy the request's own
// origin is the app's internal address, which the visitor cannot open.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const want = url.searchParams.get("to");
  const to = isLang(want) ? want : "en";
  let back = url.searchParams.get("back") || "/";
  if (!back.startsWith("/") || back.startsWith("//") || back.startsWith("/\\")) back = "/";
  return new Response(null, {
    status: 303,
    headers: {
      Location: back,
      "Set-Cookie": `lang=${to}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`,
      "Cache-Control": "no-store",
    },
  });
}
