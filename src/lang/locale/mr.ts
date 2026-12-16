// Marathi

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const mr: IBaseLocale = {
    ...en,
    language: "mr",
    languageName: "Marathi",
    ANKI_STYLE_REVIEW_KEYS: "Anki-शैलीतील पुनरावलोकन की",
    ANKI_STYLE_REVIEW_KEYS_DESC:
        "पुन्हा (Again), कठीण (Hard), चांगले (Good) आणि सोपे (Easy) यासाठी 1-2-3-4 वापरा (आणि कार्ड रीसेट करण्यासाठी 0). बंद असताना: 0 कार्ड रीसेट करतो, 1 म्हणजे कठीण, 2 म्हणजे चांगले आणि 3 म्हणजे सोपे. सानुकूल हॉटकी सक्षम असताना याचा परिणाम होत नाही.",
};

export default mr;
