// Bahasa Indonesia

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const id: IBaseLocale = {
    ...en,
    language: "id",
    languageName: "Bahasa Indonesia",
    ANKI_STYLE_REVIEW_KEYS: "Tombol review ala Anki",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "Gunakan 1-2-3-4 untuk Ulangi (Again), Sulit (Hard), Baik (Good) dan Mudah (Easy) (dan 0 untuk mereset kartu). Jika dinonaktifkan: 0 mereset kartu, 1 adalah Sulit, 2 adalah Baik dan 3 adalah Mudah. Tidak berpengaruh jika hotkey kustom diaktifkan.",
};

export default id;
