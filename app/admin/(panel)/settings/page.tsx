import SettingsForm from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Settings() {
  return <SettingsForm initial={await getSettings()} />;
}
