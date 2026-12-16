// Bengali
import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const bn: IBaseLocale = {
    ...en,
    language: "bn",
    languageName: "Bengali",
    ANKI_STYLE_REVIEW_KEYS: "Anki-স্টাইলের রিভিউ কী",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "1-2-3-4 ব্যবহার করুন আবার (Again), কঠিন (Hard), ভালো (Good) ও সহজ (Easy)-এর জন্য (এবং কার্ড রিসেট করতে 0)। নিষ্ক্রিয় থাকলে: 0 কার্ড রিসেট করে, 1 কঠিন, 2 ভালো এবং 3 সহজ। কাস্টম হটকি সক্রিয় থাকলে এর কোনো প্রভাব নেই।",
};

export default bn;
