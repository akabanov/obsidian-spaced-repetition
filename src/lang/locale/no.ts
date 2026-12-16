// Norsk
import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const no: IBaseLocale = {
    ...en,
    language: "no",
    languageName: "Norsk",
    ANKI_STYLE_REVIEW_KEYS: "Anki-stil repetisjonstaster",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "Bruk 1-2-3-4 for Igjen, Vanskelig, Bra og Lett (og 0 for å nullstille kortet). Når deaktivert: 0 nullstiller kortet, 1 er Vanskelig, 2 er Bra og 3 er Lett. Har ingen effekt når egendefinerte snarveier er aktivert.",
};

export default no;
