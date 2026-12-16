// Română
import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const ro: IBaseLocale = {
    ...en,
    language: "ro",
    languageName: "Română",
    ANKI_STYLE_REVIEW_KEYS: "Taste de revizuire în stil Anki",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "Folosiți tastele 1-2-3-4 pentru Din nou, Greu, Bine și Ușor (și 0 pentru a reseta cardul). Când este dezactivat: 0 resetează cardul, 1 este Greu, 2 este Bine și 3 este Ușor. Nu are efect când tastele rapide personalizate sunt activate.",
};

export default ro;
