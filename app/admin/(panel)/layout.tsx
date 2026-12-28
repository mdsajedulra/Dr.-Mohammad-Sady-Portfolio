import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { COLLECTIONS } from "@/lib/schema";
import Sidebar from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const p = await db();
  const [m] = await p.query("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0");
  const unread = Number((m as { n: number }[])[0].n);
  const groups = [
    {
      label: "Site",
      items: [
        { href: "/admin", label: "Dashboard" },
        { href: "/admin/settings", label: "Profile & settings" },
        { href: "/admin/sections", label: "Sections" },
        { href: "/admin/text", label: "Site text (3 languages)" },
        { href: "/admin/messages", label: "Messages", badge: unread },
      ],
    },
    { label: "Content", items: COLLECTIONS.map((c) => ({ href: `/admin/c/${c.key}`, label: c.label })) },
    { label: "Tools", items: [{ href: "/admin/import", label: "Bulk import & export" }] },
  ];
  return (
    <div className="min-h-screen bg-[#f7f3ec] md:flex">
      <Sidebar groups={groups} />
      <main className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
