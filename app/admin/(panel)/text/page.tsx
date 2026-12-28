import UiTextEditor from "@/components/admin/UiTextEditor";
import { getUiText } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function SiteText() {
  return <UiTextEditor initial={await getUiText()} />;
}
