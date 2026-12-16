// हिन्दी

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const hi: IBaseLocale = {
    ...en,
    language: "hi",
    languageName: "हिन्दी",
    ANKI_STYLE_REVIEW_KEYS: "Anki-शैली रिव्यू कुंजियाँ",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "1-2-3-4 का उपयोग फिर से, कठिन, अच्छा और आसान के लिए करें (और कार्ड रीसेट करने के लिए 0)। अक्षम होने पर: 0 कार्ड रीसेट करता है, 1 कठिन है, 2 अच्छा है और 3 आसान है। कस्टम हॉटकी सक्षम होने पर इसका कोई प्रभाव नहीं होता।",
};

export default hi;
