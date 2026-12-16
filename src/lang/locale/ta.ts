// Tamil
import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const ta: IBaseLocale = {
    ...en,
    language: "ta",
    languageName: "தமிழ்",
    ANKI_STYLE_REVIEW_KEYS: "Anki-style மதிப்பாய்வு விசைகள்",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "மீண்டும், கடினம், நன்று, எளிது ஆகியவற்றுக்கு 1-2-3-4 ஐப் பயன்படுத்தவும் (அட்டையை மீட்டமைக்க 0). முடக்கப்பட்டிருக்கும்போது: 0 அட்டையை மீட்டமைக்கும், 1 கடினம், 2 நன்று, 3 எளிது. தனிப்பயன் ஹாட்கீகள் இயக்கப்பட்டிருந்தால் இதற்கு எந்த விளைவும் இல்லை.",
};

export default ta;
