// Plain language constants, safe to import from client and server code.
export const LANG_CODES = ["en", "bn", "zh"] as const;
export type Lang = (typeof LANG_CODES)[number];
/** Languages stored as `<field>_<code>` next to the English field. */
export const EXTRA_LANGS = ["bn", "zh"] as const;
export type ExtraLang = (typeof EXTRA_LANGS)[number];

export const LANG_INFO: Record<Lang, { label: string; name: string; htmlLang: string }> = {
  en: { label: "EN", name: "English", htmlLang: "en" },
  bn: { label: "বাংলা", name: "Bangla", htmlLang: "bn" },
  zh: { label: "中文", name: "Chinese", htmlLang: "zh-Hans" },
};

export function isLang(v: unknown): v is Lang {
  return LANG_CODES.includes(v as Lang);
}
