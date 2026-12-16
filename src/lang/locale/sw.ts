// Kiswahili
import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const sw: IBaseLocale = {
    ...en,
    language: "sw",
    languageName: "Kiswahili",
    ANKI_STYLE_REVIEW_KEYS: "Funguo za kukagua za mtindo wa Anki",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "Tumia 1-2-3-4 kwa Tena, Ngumu, Nzuri na Rahisi (na 0 kuweka upya kadi). Ikizimwa: 0 huweka upya kadi, 1 ni Ngumu, 2 ni Nzuri na 3 ni Rahisi. Haina athari wakati njia za mkato maalum zimewezeshwa.",
};

export default sw;
