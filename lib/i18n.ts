import { cookies } from "next/headers";

export type Lang = "en" | "bn";

export async function getLang(): Promise<Lang> {
  const jar = await cookies();
  return jar.get("lang")?.value === "bn" ? "bn" : "en";
}

/** Returns the Bangla value of a field when the site is in Bangla and one exists. */
export function tr(data: Record<string, unknown> | undefined, field: string, lang: Lang): string {
  if (!data) return "";
  if (lang === "bn") {
    const bn = data[`${field}_bn`];
    if (typeof bn === "string" && bn.trim()) return bn;
  }
  const v = data[field];
  return v == null ? "" : String(v);
}

const UI = {
  en: {
    contact: "Contact",
    viewBooks: "View publications",
    getInTouch: "Get in touch",
    present: "Present",
    academic: "Teaching & Academic",
    professional: "Interpreting & Professional",
    isbn: "ISBN",
    published: "Published",
    publisher: "Publisher",
    level: "Level",
    pages: "Pages",
    details: "Details",
    buy: "Buy this book",
    allBooks: "All publications",
    backHome: "Back to home",
    email: "Email",
    whatsapp: "WhatsApp",
    phone: "Phone",
    office: "Office",
    yourName: "Your name",
    yourEmail: "Email",
    yourPhone: "Phone or WhatsApp",
    subject: "Subject",
    message: "Message",
    send: "Send message",
    sending: "Sending…",
    sent: "Thank you. Your message has been sent.",
    failed: "Sorry, the message could not be sent. Please try again.",
    downloadCv: "Download CV",
    menu: "Menu",
    thesis: "Thesis",
    rights: "All rights reserved.",
    otherBooks: "More publications",
  },
  bn: {
    contact: "যোগাযোগ",
    viewBooks: "প্রকাশনা দেখুন",
    getInTouch: "যোগাযোগ করুন",
    present: "বর্তমান",
    academic: "শিক্ষকতা ও একাডেমিক",
    professional: "দোভাষী ও পেশাগত",
    isbn: "ISBN",
    published: "প্রকাশকাল",
    publisher: "প্রকাশক",
    level: "স্তর",
    pages: "পৃষ্ঠা",
    details: "বিস্তারিত",
    buy: "বইটি কিনুন",
    allBooks: "সব প্রকাশনা",
    backHome: "হোমে ফিরুন",
    email: "ইমেইল",
    whatsapp: "হোয়াটসঅ্যাপ",
    phone: "ফোন",
    office: "অফিস",
    yourName: "আপনার নাম",
    yourEmail: "ইমেইল",
    yourPhone: "ফোন বা হোয়াটসঅ্যাপ",
    subject: "বিষয়",
    message: "বার্তা",
    send: "বার্তা পাঠান",
    sending: "পাঠানো হচ্ছে…",
    sent: "ধন্যবাদ। আপনার বার্তা পাঠানো হয়েছে।",
    failed: "দুঃখিত, বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।",
    downloadCv: "সিভি ডাউনলোড",
    menu: "মেনু",
    thesis: "থিসিস",
    rights: "সর্বস্বত্ব সংরক্ষিত।",
    otherBooks: "আরও প্রকাশনা",
  },
} as const;

export type UIKey = keyof typeof UI.en;
export function ui(lang: Lang) {
  return UI[lang];
}
