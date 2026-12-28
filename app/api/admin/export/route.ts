import Papa from "papaparse";
import { requireAdmin } from "@/lib/auth";
import { getEntries } from "@/lib/content";
import { dataKeys, getCollection } from "@/lib/schema";

export async function GET(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const url = new URL(req.url);
  const c = getCollection(url.searchParams.get("collection") || "");
  if (!c) return Response.json({ error: "Unknown collection" }, { status: 400 });
  const format = url.searchParams.get("format") === "json" ? "json" : "csv";
  const template = url.searchParams.get("template") === "1";
  const keys = dataKeys(c).filter((k) => !c.fields.find((f) => f.name === k && f.type === "image"));
  const entries = template ? [] : await getEntries(c.key, { includeHidden: true });
  const rows = entries.map((e) => {
    const o: Record<string, unknown> = {};
    for (const k of keys) o[k] = e.data[k] ?? "";
    o.visible = e.visible ? "yes" : "no";
    return o;
  });
  const name = `${c.key}${template ? "-template" : ""}.${format}`;
  const body =
    format === "json"
      ? JSON.stringify(rows, null, 2)
      : "\uFEFF" + Papa.unparse(rows.length ? rows : [], { columns: [...keys, "visible"] });
  return new Response(body, {
    headers: {
      "content-type": format === "json" ? "application/json; charset=utf-8" : "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${name}"`,
    },
  });
}
