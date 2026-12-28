import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign in", robots: { index: false } };

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="paper-texture grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-card p-8 shadow-xl">
        <div className="flex items-center gap-3">
          <span lang="zh-Hans" className="seal h-10 w-10 text-xl font-bold">师</span>
          <div>
            <h1 className="font-serif text-2xl font-semibold">Admin panel</h1>
            <p className="text-sm text-muted">Sign in to edit the portfolio</p>
          </div>
        </div>
        {adminConfigured() ? (
          <LoginForm />
        ) : (
          <p className="mt-6 rounded-xl bg-[#fbf3e6] p-4 text-sm text-ink-2">
            The admin password isn&apos;t set yet. Add an environment variable named <b>ADMIN_PASSWORD</b> (at least 8 characters) in your
            hosting panel and restart the app.
          </p>
        )}
      </div>
    </div>
  );
}
