import { DataStore } from "src/data/data-store/base/data-store";
import { CardFrontBackUtil } from "src/data/data-structures/card/questions/question-type";
import { TopicPath } from "src/data/data-structures/deck/topic-path";
import { DEFAULT_SETTINGS } from "src/data/settings";
import { Note } from "src/note/note";
import { TextDirection } from "src/utils/strings";

import { UnitTestSRFile } from "../helpers/unit-test-file";
import { unitTestSetupStandardDataStoreAlgorithm } from "../helpers/unit-test-setup";
import { createTestNoteQuestionParser } from "../sample-items";

beforeAll(() => unitTestSetupStandardDataStoreAlgorithm(DEFAULT_SETTINGS));

async function parse(text: string) {
    const parser = createTestNoteQuestionParser(DEFAULT_SETTINGS);
    const file = new UnitTestSRFile(text);
    const qs = await parser.createQuestionList(file, TextDirection.Ltr, TopicPath.emptyPath, true);
    new Note(file, qs);
    return { qs, file };
}

describe("edit modal front/back split", () => {
    test("multi-line card whose front contains the '?' separator", async () => {
        const { qs } = await parse("#flashcards\nWhat is 1+1?\n?\nTwo? Yes");
        const q = qs[0];
        expect(
            CardFrontBackUtil.split(
                q.questionType,
                q.questionText.actualQuestion,
                DEFAULT_SETTINGS,
            ),
        ).toEqual({ front: "What is 1+1?", back: "Two? Yes" });
    });

    test("single-line card whose answer contains the separator", async () => {
        const { qs } = await parse("#flashcards\nQ::A::B <!--SR:!2023-09-10,3,250-->");
        const q = qs[0];
        expect(
            CardFrontBackUtil.split(
                q.questionType,
                q.questionText.actualQuestion,
                DEFAULT_SETTINGS,
            ),
        ).toEqual({ front: "Q", back: "A::B" });
    });

    test("callout wrapper does not leak into the question text", async () => {
        const { qs } = await parse(
            "#flashcards\nQ::A\n> [!sr|card-metadata]\n> <!--SR:!2023-09-10,3,250-->\n",
        );
        expect(qs[0].questionText.actualQuestion).toEqual("Q::A");
        expect(qs[0].cards[0].back).toEqual("A");
    });

    test("only the schedule comment is removed from a line with other comments", () => {
        expect(
            DataStore.getInstance().removeScheduleInfo("A <!--SR:!2023-09-10,3,250--> <!-- c -->"),
        ).toEqual("A  <!-- c -->");
    });
});

describe("delete card", () => {
    test("keeps the note-level tag line sitting directly above a multi-line card", async () => {
        const text = "#flashcards\nQ\n?\nA\n\nZ::Y";
        const { qs, file } = await parse(text);
        await DataStore.getInstance().delete(qs[0]);
        expect(await file.read()).toEqual("#flashcards\nZ::Y");
    });

    test("deleting a single-line card leaves its neighbours alone", async () => {
        const text = "#flashcards\nQ::A\n<!--SR:!2023-09-10,3,250-->\n\nZ::Y\n";
        const { qs, file } = await parse(text);
        await DataStore.getInstance().delete(qs[0]);
        expect(await file.read()).toEqual("#flashcards\nZ::Y\n");
    });
});

describe("delete card: trailing empty lines", () => {
    test.each([
        ["all of them, keeping those above", "A::B\n\nQ::A\n\n \n\nZ::Y", "A::B\n\nZ::Y"],
        ["at the end of the note", "A::B\n\nQ\n?\nA\n\n\n", "A::B\n\n"],
        ["of the only card", "Q::A\n\n\n", ""],
        ["indentation of the next line stays", "Q::A\n\n    code", "    code"],
        ["before a multi-line card", "Q::A\n\nZ\n?\nY", "Z\n?\nY"],
        ["text above stays apart from it", "Text\nQ::A\n\n\nZ\n?\nY", "Text\n\nZ\n?\nY"],
    ])("%s", async (_, text, expected) => {
        const { qs, file } = await parse(`#flashcards\n\n${text}`);
        const target = qs.find((q) => q.questionText.actualQuestion.startsWith("Q"));
        await DataStore.getInstance().delete(target);
        expect(await file.read()).toEqual(`#flashcards\n\n${expected}`);
    });

    test("later questions move up with the removed lines", async () => {
        const { qs } = await parse("#flashcards\nQ::A\n\n\nZ::Y");
        await DataStore.getInstance().delete(qs[0]);
        expect(qs[1].lineNo).toBe(1);
    });
});

describe("line numbers follow inserted <!--SR comments", () => {
    test("later questions shift when an SR comment is added on its own line", async () => {
        const { qs } = await parse("#flashcards\nQ::A\n\nZ::Y\n");
        const settings = { ...DEFAULT_SETTINGS, cardCommentOnSameLine: false };
        const before = qs[1].lineNo;
        const { RepItemScheduleInfoOsr } =
            await import("src/scheduling/algorithms/osr/rep-item-schedule-info-osr");
        qs[0].cards[0].scheduleInfo = RepItemScheduleInfoOsr.fromDueDateStr("2023-09-10", 3, 250);
        const out = qs[0].updateQuestionWithinNoteText("#flashcards\nQ::A\n\nZ::Y\n", settings);
        expect(out).toContain("Q::A\n<!--SR:");
        expect(qs[1].lineNo).toBe(before + 1);
    });
});
