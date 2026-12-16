// Dansk
import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const dn: IBaseLocale = {
    ...en,
    language: "da",
    languageName: "Dansk",
    ANKI_STYLE_REVIEW_KEYS: "Anki-stil bedømmelsestaster",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "Brug 1-2-3-4 til Igen, Svært, Godt og Nemt (og 0 til at nulstille kortet). Når slået fra: 0 nulstiller kortet, 1 er Svært, 2 er Godt og 3 er Nemt. Har ingen effekt, når tilpassede genveje er slået til.",
};

export default dn;
