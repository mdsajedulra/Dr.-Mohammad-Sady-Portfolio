// Built-in interface text (buttons, labels) in each language. The admin panel's
// "Site text" page can change any of it; saved wording wins over these defaults.
import type { Lang } from "./i18n-langs";

const ZH_UI = {
  contact: "联系",
  viewBooks: "查看著作",
  getInTouch: "联系我",
  present: "至今",
  academic: "教学与学术",
  professional: "口译与专业工作",
  isbn: "ISBN",
  published: "出版时间",
  publisher: "出版社",
  level: "适用水平",
  pages: "页数",
  details: "详情",
  buy: "购买本书",
  allBooks: "全部著作",
  backHome: "返回首页",
  email: "电子邮件",
  whatsapp: "WhatsApp",
  phone: "电话",
  office: "办公地址",
  yourName: "您的姓名",
  yourEmail: "电子邮件",
  yourPhone: "电话或 WhatsApp",
  subject: "主题",
  message: "留言",
  send: "发送留言",
  sending: "发送中…",
  sent: "谢谢，您的留言已发送。",
  failed: "抱歉，留言发送失败，请重试。",
  downloadCv: "下载简历",
  menu: "菜单",
  thesis: "论文",
  rights: "版权所有。",
  otherBooks: "更多著作",
  footerQuote: "学而时习之，不亦说乎？（孔子）",
};

export const DEFAULT_UI = {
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
    footerQuote: "To learn and practise it in due time, is that not a joy? (Confucius)",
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
    footerQuote: "শেখো আর নিয়মিত চর্চা করো, এতে কি আনন্দ নেই? (কনফুসিয়াস)",
  },
  zh: ZH_UI,
};

export type UIKey = keyof typeof DEFAULT_UI.en;
export type UIText = Record<UIKey, string>;
export const UI_KEYS = Object.keys(DEFAULT_UI.en) as UIKey[];

/** What each piece of interface text is, for the admin panel. */
export const UI_LABELS: Record<UIKey, string> = {
  contact: "Contact button in the header",
  viewBooks: "Hero button: view publications",
  getInTouch: "Hero button: get in touch",
  present: "Word for a job that is still going on",
  academic: "Experience group: teaching and academic",
  professional: "Experience group: interpreting and professional",
  isbn: "ISBN label",
  published: "Book detail: year published",
  publisher: "Book detail: publisher",
  level: "Book detail: level",
  pages: "Book detail: pages",
  details: "Link to a book's page",
  buy: "Button: buy this book",
  allBooks: "Link: all publications",
  backHome: "Link: back to home",
  email: "Contact: email",
  whatsapp: "Contact: WhatsApp",
  phone: "Contact: phone",
  office: "Contact: office address",
  yourName: "Contact form: name",
  yourEmail: "Contact form: email",
  yourPhone: "Contact form: phone",
  subject: "Contact form: subject",
  message: "Contact form: message",
  send: "Contact form: send button",
  sending: "Contact form: while sending",
  sent: "Contact form: sent",
  failed: "Contact form: could not send",
  downloadCv: "Button: download CV",
  menu: "Mobile menu button",
  thesis: "Education: thesis label",
  rights: "Footer: all rights reserved",
  otherBooks: "Book page: more publications",
  footerQuote: "Footer: translation of the Confucius line",
};

/** Interface text for a language: the admin's own wording where set, else the built-in text. */
export function uiFrom(lang: Lang, overrides: unknown): UIText {
  const o = (overrides && typeof overrides === "object" ? (overrides as Record<string, Record<string, unknown>>) : {}) || {};
  const out = {} as UIText;
  for (const k of UI_KEYS) {
    const mine = o[lang]?.[k];
    const en = o.en?.[k];
    out[k] =
      (typeof mine === "string" && mine.trim() ? mine : "") ||
      DEFAULT_UI[lang][k] ||
      (typeof en === "string" && en.trim() ? en : "") ||
      DEFAULT_UI.en[k];
  }
  return out;
}

