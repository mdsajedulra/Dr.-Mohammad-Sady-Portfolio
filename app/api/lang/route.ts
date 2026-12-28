import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const to = url.searchParams.get("to") === "bn" ? "bn" : "en";
  let back = url.searchParams.get("back") || "/";
  if (!back.startsWith("/") || back.startsWith("//")) back = "/";
  const res = NextResponse.redirect(new URL(back, url.origin), 303);
  res.cookies.set("lang", to, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}
