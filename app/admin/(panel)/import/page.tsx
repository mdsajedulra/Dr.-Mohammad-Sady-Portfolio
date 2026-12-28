import ImportTool from "@/components/admin/ImportTool";
import { getCollection } from "@/lib/schema";

export const dynamic = "force-dynamic";

export default async function ImportPage({ searchParams }: { searchParams: Promise<{ collection?: string }> }) {
  const k = (await searchParams).collection || "books";
  return <ImportTool initialCollection={getCollection(k) && k !== "gallery" ? k : "books"} />;
}
