// Thai
import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const th: IBaseLocale = {
    ...en,
    language: "th",
    languageName: "ภาษาไทย",
    ANKI_STYLE_REVIEW_KEYS: "ปุ่มลัดการทบทวนแบบ Anki",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "ใช้ 1-2-3-4 สำหรับ Again, Hard, Good และ Easy (และ 0 เพื่อรีเซ็ตการ์ด) เมื่อปิดใช้งาน: 0 รีเซ็ตการ์ด, 1 คือ Hard, 2 คือ Good และ 3 คือ Easy ไม่มีผลเมื่อเปิดใช้งานปุ่มลัดแบบกำหนดเอง",
};

export default th;
