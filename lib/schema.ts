// Content model for the portfolio. Every list on the site is a "collection" of entries,
// edited from the admin panel. Fields marked `bn: true` are translatable: they also get an
// optional Bangla (`<name>_bn`) and Chinese (`<name>_zh`) version, unless `noZh` is set.
// The site falls back to English when a translation is empty.

import { EXTRA_LANGS, ExtraLang } from "./i18n-langs";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "url"
  | "email"
  | "image"
  | "select"
  | "boolean";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  /** Translatable: gets Bangla and Chinese versions. */
  bn?: boolean;
  /** Translatable, but has no Chinese version (e.g. it already holds Chinese elsewhere). */
  noZh?: boolean;
  required?: boolean;
  options?: string[];
  help?: string;
  placeholder?: string;
}

export interface Collection {
  key: string;
  label: string;
  singular: string;
  description: string;
  titleField: string;
  subtitleField?: string;
  /** Field used to match rows when bulk importing in "update" mode. */
  matchField: string;
  fields: Field[];
}

export const COLLECTIONS: Collection[] = [
  {
    key: "stats",
    label: "Highlights",
    singular: "Highlight",
    description: "The short numbers shown under the hero (years of teaching, books, and so on).",
    titleField: "value",
    subtitleField: "label",
    matchField: "label",
    fields: [
      { name: "value", label: "Value", type: "text", required: true, placeholder: "26+" },
      { name: "label", label: "Label", type: "text", bn: true, required: true, placeholder: "Years of teaching" },
    ],
  },
  {
    key: "education",
    label: "Education",
    singular: "Degree",
    description: "Degrees and courses, newest first.",
    titleField: "degree",
    subtitleField: "institution",
    matchField: "degree",
    fields: [
      { name: "degree", label: "Degree", type: "text", bn: true, required: true },
      { name: "field", label: "Major / subject", type: "text", bn: true },
      { name: "detail", label: "Thesis or details", type: "textarea", bn: true },
      { name: "institution", label: "Institution", type: "text", bn: true },
      { name: "location", label: "Location", type: "text", bn: true },
      { name: "period", label: "Years", type: "text", placeholder: "2012 – 2015" },
      { name: "result", label: "Result / note", type: "text" },
    ],
  },
  {
    key: "experience",
    label: "Experience",
    singular: "Position",
    description: "Teaching, academic and professional positions.",
    titleField: "role",
    subtitleField: "organization",
    matchField: "organization",
    fields: [
      { name: "role", label: "Job title", type: "text", bn: true, required: true },
      { name: "organization", label: "Organization", type: "text", bn: true, required: true },
      { name: "category", label: "Category", type: "select", options: ["Academic", "Professional"] },
      { name: "location", label: "Location", type: "text", bn: true },
      { name: "period", label: "Period", type: "text", placeholder: "2016 – Present" },
      { name: "current", label: "Current position", type: "boolean" },
      { name: "link", label: "Link (optional)", type: "url" },
      { name: "description", label: "Description", type: "textarea", bn: true },
    ],
  },
  {
    key: "books",
    label: "Publications",
    singular: "Book",
    description: "Books and other publications. These can be imported in bulk from CSV or JSON.",
    titleField: "title",
    subtitleField: "isbn",
    matchField: "isbn",
    fields: [
      { name: "title", label: "Title", type: "text", bn: true, required: true },
      { name: "subtitle", label: "Subtitle", type: "text", bn: true },
      { name: "isbn", label: "ISBN", type: "text" },
      { name: "year", label: "Year", type: "text" },
      { name: "publisher", label: "Publisher", type: "text", bn: true },
      { name: "level", label: "Level / audience", type: "text", bn: true, placeholder: "HSK 1 – 4" },
      { name: "pages", label: "Pages", type: "text" },
      { name: "description", label: "Description", type: "textarea", bn: true },
      { name: "cover", label: "Cover image", type: "image" },
      { name: "cover_char", label: "Cover character (used when there is no image)", type: "text", placeholder: "书" },
      { name: "buy_url", label: "Buy link", type: "url" },
      { name: "featured", label: "Show on home page", type: "boolean" },
      { name: "slug", label: "Web address (slug)", type: "text", help: "Leave empty to make one from the title." },
    ],
  },
  {
    key: "translations",
    label: "Translation works",
    singular: "Translation",
    description: "Chinese–Bangla translation projects.",
    titleField: "title",
    subtitleField: "client",
    matchField: "title",
    fields: [
      { name: "title", label: "Title", type: "text", bn: true, required: true },
      { name: "type", label: "Type", type: "text", bn: true, placeholder: "Documentary, TV drama, book…" },
      { name: "year", label: "Year", type: "text" },
      { name: "client", label: "For / publisher", type: "text", bn: true },
      { name: "description", label: "Description", type: "textarea", bn: true },
    ],
  },
  {
    key: "interpreting",
    label: "Interpreting & guiding",
    singular: "Engagement",
    description: "Interpreting and guiding work for delegations, conferences and media.",
    titleField: "organization",
    subtitleField: "date",
    matchField: "organization",
    fields: [
      { name: "organization", label: "Organization / delegation", type: "text", bn: true, required: true },
      { name: "role", label: "Role", type: "text", bn: true },
      { name: "date", label: "Date", type: "text" },
      { name: "location", label: "Location", type: "text", bn: true },
      { name: "description", label: "What the work was", type: "textarea", bn: true },
    ],
  },
  {
    key: "trainings",
    label: "Training",
    singular: "Training",
    description: "Professional training and seminars.",
    titleField: "title",
    subtitleField: "organization",
    matchField: "title",
    fields: [
      { name: "title", label: "Topic", type: "text", bn: true, required: true },
      { name: "organization", label: "Organization", type: "text", bn: true },
      { name: "location", label: "Location", type: "text", bn: true },
      { name: "date", label: "Date", type: "text" },
    ],
  },
  {
    key: "languages",
    label: "Languages",
    singular: "Language",
    description: "Language proficiency.",
    titleField: "name",
    subtitleField: "level",
    matchField: "name",
    fields: [
      { name: "name", label: "Language", type: "text", bn: true, required: true },
      { name: "native_name", label: "Name in that language", type: "text", placeholder: "中文" },
      { name: "level", label: "Level", type: "text", bn: true, placeholder: "Fluent" },
      { name: "strength", label: "Strength (1–5 dots)", type: "number" },
    ],
  },
  {
    key: "awards",
    label: "Awards",
    singular: "Award",
    description: "Awards and honours.",
    titleField: "title",
    subtitleField: "organization",
    matchField: "title",
    fields: [
      { name: "title", label: "Award", type: "text", bn: true, required: true },
      { name: "organization", label: "Given by", type: "text", bn: true },
      { name: "year", label: "Year", type: "text" },
    ],
  },
  {
    key: "organizations",
    label: "Organizational roles",
    singular: "Role",
    description: "Clubs, unions and associations.",
    titleField: "position",
    subtitleField: "organization",
    matchField: "organization",
    fields: [
      { name: "position", label: "Position", type: "text", bn: true, required: true },
      { name: "organization", label: "Organization", type: "text", bn: true, required: true },
      { name: "period", label: "Period", type: "text" },
    ],
  },
  {
    key: "gallery",
    label: "Gallery",
    singular: "Photo",
    description: "Photos from classes, events and visits. The section stays hidden until you add one.",
    titleField: "caption",
    matchField: "caption",
    fields: [
      { name: "image", label: "Photo", type: "image", required: true },
      { name: "caption", label: "Caption", type: "text", bn: true },
    ],
  },
];

export function getCollection(key: string) {
  return COLLECTIONS.find((c) => c.key === key);
}

/** The translation languages a field has. */
export function fieldLangs(f: Field): ExtraLang[] {
  if (!f.bn) return [];
  return EXTRA_LANGS.filter((l) => !(l === "zh" && f.noZh));
}

/** A field's name plus its translations' names (`title`, `title_bn`, `title_zh`). */
export function fieldKeys(f: Field) {
  return [f.name, ...fieldLangs(f).map((l) => `${f.name}_${l}`)];
}

/** All field names that can hold data for a collection, translations included. */
export function dataKeys(c: Collection) {
  return c.fields.flatMap(fieldKeys);
}

// ---------- Site settings ----------

export interface SettingField extends Field {
  group: string;
}

export const SETTING_GROUPS = [
  { key: "profile", label: "Profile" },
  { key: "hero", label: "Hero & quote" },
  { key: "contact", label: "Contact (shown publicly)" },
  { key: "social", label: "Social links" },
  { key: "seo", label: "Search & sharing" },
  { key: "languages", label: "Languages" },
];

export const SETTING_FIELDS: SettingField[] = [
  { group: "profile", name: "name", label: "Full name", type: "text", bn: true, required: true },
  { group: "profile", name: "short_name", label: "Short name (header)", type: "text", bn: true },
  { group: "profile", name: "headline", label: "Headline", type: "text", bn: true },
  { group: "profile", name: "eyebrow", label: "Small line above the name", type: "text", bn: true },
  { group: "profile", name: "photo", label: "Portrait photo", type: "image" },
  { group: "profile", name: "summary", label: "About / summary", type: "textarea", bn: true },
  { group: "profile", name: "about_more", label: "About: second paragraph", type: "textarea", bn: true },
  { group: "profile", name: "location", label: "Based in", type: "text", bn: true },
  { group: "hero", name: "intro", label: "Hero introduction", type: "textarea", bn: true },
  { group: "hero", name: "quote_zh", label: "Quote in Chinese", type: "text" },
  { group: "hero", name: "quote_pinyin", label: "Quote pinyin", type: "text" },
  { group: "hero", name: "quote", label: "Quote translation", type: "text", bn: true, noZh: true },
  { group: "hero", name: "quote_source", label: "Quote source", type: "text", bn: true },
  { group: "hero", name: "cv_url", label: "CV download link (optional)", type: "url" },
  { group: "contact", name: "email", label: "Email", type: "email" },
  { group: "contact", name: "whatsapp", label: "WhatsApp number (with country code)", type: "text", placeholder: "+8801XXXXXXXXX" },
  { group: "contact", name: "phone", label: "Phone (optional)", type: "text" },
  { group: "contact", name: "office", label: "Office / institute address", type: "textarea", bn: true },
  { group: "contact", name: "contact_note", label: "Line above the contact form", type: "text", bn: true },
  { group: "contact", name: "form_enabled", label: "Show the contact form", type: "boolean" },
  { group: "social", name: "facebook", label: "Facebook", type: "url" },
  { group: "social", name: "youtube", label: "YouTube", type: "url" },
  { group: "social", name: "linkedin", label: "LinkedIn", type: "url" },
  { group: "social", name: "website", label: "Institute website", type: "url" },
  { group: "seo", name: "seo_title", label: "Page title", type: "text" },
  { group: "seo", name: "seo_description", label: "Description", type: "textarea" },
  { group: "seo", name: "og_image", label: "Share image", type: "image" },
  {
    group: "languages",
    name: "default_lang",
    label: "Language a first-time visitor sees",
    type: "select",
    options: ["en", "bn", "zh"],
    help: "en = English, bn = Bangla, zh = Chinese. Visitors can still switch with the buttons at the top.",
  },
  { group: "languages", name: "hide_bn", label: "Hide Bangla (remove বাংলা from the language buttons)", type: "boolean" },
  { group: "languages", name: "hide_zh", label: "Hide Chinese (remove 中文 from the language buttons)", type: "boolean" },
];

// ---------- Sections (order, visibility, titles) ----------

export interface SectionConfig {
  key: string;
  enabled: boolean;
  title: string;
  title_bn: string;
  title_zh: string;
}

export const DEFAULT_SECTIONS: SectionConfig[] = [
  { key: "about", enabled: true, title: "About", title_bn: "পরিচিতি", title_zh: "关于我" },
  { key: "education", enabled: true, title: "Education", title_bn: "শিক্ষা", title_zh: "教育背景" },
  { key: "experience", enabled: true, title: "Experience", title_bn: "কর্মজীবন", title_zh: "工作经历" },
  { key: "books", enabled: true, title: "Publications", title_bn: "প্রকাশনা", title_zh: "著作" },
  { key: "translations", enabled: true, title: "Translation Works", title_bn: "অনুবাদকর্ম", title_zh: "翻译作品" },
  { key: "interpreting", enabled: true, title: "Interpreting & Guiding", title_bn: "দোভাষী ও গাইড", title_zh: "口译经历" },
  { key: "trainings", enabled: true, title: "Professional Training", title_bn: "প্রশিক্ষণ", title_zh: "专业培训" },
  { key: "languages", enabled: true, title: "Languages", title_bn: "ভাষা", title_zh: "语言能力" },
  { key: "awards", enabled: true, title: "Awards & Honours", title_bn: "পুরস্কার ও সম্মাননা", title_zh: "荣誉奖项" },
  { key: "organizations", enabled: true, title: "Organizational Roles", title_bn: "সাংগঠনিক দায়িত্ব", title_zh: "社会任职" },
  { key: "gallery", enabled: true, title: "Gallery", title_bn: "ছবি", title_zh: "相册" },
  { key: "contact", enabled: true, title: "Contact", title_bn: "যোগাযোগ", title_zh: "联系方式" },
];
