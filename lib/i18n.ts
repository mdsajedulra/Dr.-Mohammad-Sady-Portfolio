import { cookies } from "next/headers";
import { cache } from "react";
import { getSettings, getUiText } from "./content";
import { uiFrom, type UIText } from "./ui-text";

import { EXTRA_LANGS, LANG_CODES, LANG_INFO, Lang, isLang } from "./i18n-langs";

export { EXTRA_LANGS, LANG_CODES, LANG_INFO, isLang };
export type { Lang, ExtraLang } from "./i18n-langs";

export function htmlLang(lang: Lang) {
  return LANG_INFO[lang]?.htmlLang || "en";
}

type Settings = Record<string, unknown>;

/** Languages switched on in the admin panel (English is always on). */
export function enabledLangs(s: Settings): Lang[] {
  return LANG_CODES.filter((c) => c === "en" || !s[`hide_${c}`]);
}

async function loadSettings(): Promise<Settings> {
  try {
    return await getSettings();
  } catch {
    return {};
  }
}

/** The visitor's language: their choice if it is switched on, else the site's default. */
export const getLang = cache(async (): Promise<Lang> => {
  const jar = await cookies();
  const s = await loadSettings();
  const on = enabledLangs(s);
  const picked = jar.get("lang")?.value;
  if (isLang(picked) && on.includes(picked)) return picked;
  const def = s.default_lang;
  if (isLang(def) && on.includes(def)) return def;
  return "en";
});

/** Returns the field in the visitor's language when that version exists, else the English one. */
export function tr(data: Record<string, unknown> | undefined, field: string, lang: Lang): string {
  if (!data) return "";
  if (lang !== "en") {
    const v = data[`${field}_${lang}`];
    if (typeof v === "string" && v.trim()) return v;
  }
  const v = data[field];
  return v == null ? "" : String(v);
}

/** A section heading in the visitor's language. */
export function sectionTitle(sec: { title: string; title_bn?: string; title_zh?: string } | undefined, lang: Lang, fallback = "") {
  if (!sec) return fallback;
  if (lang === "bn") return sec.title_bn || sec.title || fallback;
  if (lang === "zh") return sec.title_zh || sec.title || fallback;
  return sec.title || fallback;
}

export { DEFAULT_UI, UI_KEYS, UI_LABELS, uiFrom } from "./ui-text";
export type { UIKey, UIText } from "./ui-text";

export const getUiOverrides = cache(async (): Promise<unknown> => {
  try {
    return await getUiText();
  } catch {
    return {};
  }
});

export async function getUi(lang: Lang): Promise<UIText> {
  return uiFrom(lang, await getUiOverrides());
}
