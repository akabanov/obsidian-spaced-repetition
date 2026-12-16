// Vietnamese
import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const vi: IBaseLocale = {
    ...en,
    language: "vi",
    languageName: "Tiếng Việt",
    ANKI_STYLE_REVIEW_KEYS: "Phím ôn tập kiểu Anki",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "Dùng 1-2-3-4 cho Học lại (Again), Khó (Hard), Tốt (Good) và Dễ (Easy) (và 0 để đặt lại thẻ). Khi tắt: 0 đặt lại thẻ, 1 là Khó, 2 là Tốt và 3 là Dễ. Không có tác dụng khi bật phím tắt tùy chỉnh.",
};

export default vi;
