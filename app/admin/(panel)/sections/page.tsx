import SectionsEditor from "@/components/admin/SectionsEditor";
import { getSections } from "@/lib/content";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Sections() {
  const p = await db();
  const [rows] = await p.query("SELECT collection, SUM(visible) AS n FROM entries GROUP BY collection");
  const counts = Object.fromEntries((rows as { collection: string; n: number }[]).map((r) => [r.collection, Number(r.n)]));
  return <SectionsEditor initial={await getSections()} counts={counts} />;
}
