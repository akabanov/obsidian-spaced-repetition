// Afrikaans

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const af: IBaseLocale = {
    ...en,
    language: "af",
    languageName: "Afrikaans",
    ANKI_STYLE_REVIEW_KEYS: "Anki-styl hersieningsleutels",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "Gebruik 1-2-3-4 vir Weer, Moeilik, Goed en Maklik (en 0 om die kaart terug te stel). Wanneer gedeaktiveer: 0 stel die kaart terug, 1 is Moeilik, 2 is Goed en 3 is Maklik. Het geen effek wanneer pasgemaakte sneltoetse geaktiveer is nie.",
};

export default af;
