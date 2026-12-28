import MessagesList from "@/components/admin/MessagesList";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Messages() {
  const p = await db();
  const [rows] = await p.query("SELECT id, name, email, phone, subject, body, is_read, created_at FROM messages ORDER BY id DESC LIMIT 500");
  const list = (rows as Record<string, unknown>[]).map((r) => ({ ...r, created_at: new Date(r.created_at as string).toISOString() }));
  return <MessagesList initial={list as never} />;
}
