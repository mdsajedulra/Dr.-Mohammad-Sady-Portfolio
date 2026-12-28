import { notFound } from "next/navigation";
import CollectionEditor from "@/components/admin/CollectionEditor";
import { getEntries } from "@/lib/content";
import { getCollection } from "@/lib/schema";

export const dynamic = "force-dynamic";

export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const c = getCollection((await params).collection);
  if (!c) notFound();
  const entries = await getEntries(c.key, { includeHidden: true });
  return <CollectionEditor key={c.key} c={c} initial={entries.map((e) => ({ id: e.id, data: e.data, visible: e.visible }))} />;
}
