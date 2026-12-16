// Urdu

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const ur: IBaseLocale = {
    ...en,
    language: "ur",
    languageName: "اردو",
    ANKI_STYLE_REVIEW_KEYS: "Anki طرز کی جائزہ کلیدیں",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "دوبارہ (Again)، مشکل (Hard)، اچھا (Good) اور آسان (Easy) کے لیے 1-2-3-4 استعمال کریں (اور کارڈ ری سیٹ کرنے کے لیے 0)۔ غیر فعال ہونے پر: 0 کارڈ ری سیٹ کرتا ہے، 1 مشکل ہے، 2 اچھا ہے اور 3 آسان ہے۔ کسٹم ہاٹ کیز فعال ہونے پر اس کا کوئی اثر نہیں ہوتا۔",
};

export default ur;
