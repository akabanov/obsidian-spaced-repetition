// Português

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const pt: IBaseLocale = {
    ...en,
    language: "pt",
    languageName: "Português",
    ANKI_STYLE_REVIEW_KEYS: "Teclas de revisão estilo Anki",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "Use 1-2-3-4 para Errei, Difícil, Bom e Fácil (e 0 para repor o cartão). Quando desativado: 0 repõe o cartão, 1 é Difícil, 2 é Bom e 3 é Fácil. Não tem efeito quando os atalhos personalizados estão ativados.",
};

export default pt;
