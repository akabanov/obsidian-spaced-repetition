import {
    MULTI_SCHEDULING_EXTRACTOR,
    SM2_SCHEDULE_INFO_EXTRACTOR,
    SR_METADATA_CALLOUT_WITH_COMMENT_FINDER,
} from "src/data/constants";
import { IDataStore, StorageType } from "src/data/data-store/base/data-store";
import { IFileModifier } from "src/data/data-store/base/file-modifier";
import { RepItemStorageInfo } from "src/data/data-store/base/rep-item-storage-info";
import { CardType, Question } from "src/data/data-structures/card/questions/question";
import { SRSettings } from "src/data/settings";
import { RepItemScheduleInfo } from "src/scheduling/algorithms/base/rep-item-schedule-info";
import { CommentParser } from "src/utils/comment-parser";
import { countLines, MultiLineTextFinder } from "src/utils/strings";

// Marks where the deleted question was, a character that markdown notes don't contain
const DELETION_MARK = "\u0000";

export class NotesDataStore implements IDataStore {
    public readonly storageType = StorageType.NOTES;
    private settings: SRSettings;
    public readonly fileModifier: IFileModifier;
    public isStructureInitialized: Promise<boolean>;

    constructor(settings: SRSettings, scheduleDeleter: IFileModifier) {
        this.settings = settings;
        this.fileModifier = scheduleDeleter;
        this.isStructureInitialized = Promise.resolve(true);
    }

    /**
     * Creates scheduling information from a question text and its storage info.
     *
     * @param originalQuestionText
     * @param _
     * @returns
     */
    createSchedule(originalQuestionText: string, _: RepItemStorageInfo): RepItemScheduleInfo[] {
        const schedulingComment = originalQuestionText.match(/<!--SR:(.+?)-->/m)?.[1];
        if (schedulingComment) {
            return CommentParser.parseMultiScheduleComment(schedulingComment) ?? [];
        }

        // Handle legacy scheduling comments for backward compatibility, but prefer the multi-scheduling format if both are presentwd
        const sm2MultiScheduling = [...originalQuestionText.matchAll(MULTI_SCHEDULING_EXTRACTOR)];
        if (sm2MultiScheduling.length > 0) {
            return sm2MultiScheduling
                .map((match) =>
                    CommentParser.parseSM2Schedule(
                        match[1],
                        parseInt(match[2]),
                        parseInt(match[3]),
                    ),
                )
                .filter((info): info is RepItemScheduleInfo => info !== null);
        }

        const result: RepItemScheduleInfo[] = [];
        const scheduling = [...originalQuestionText.matchAll(SM2_SCHEDULE_INFO_EXTRACTOR)];
        for (const match of scheduling) {
            const dueDateStr = match[1];
            const interval = parseInt(match[2]);
            const ease = parseInt(match[3]);
            const parsedSchedule = CommentParser.parseSM2Schedule(dueDateStr, interval, ease);
            if (parsedSchedule) {
                result.push(parsedSchedule);
            }
        }
        return result;
    }

    /**
     * Removes scheduling information from a question text.
     *
     * @param questionText
     * @returns
     */
    removeScheduleInfo(questionText: string): string {
        return questionText
            .replace(SR_METADATA_CALLOUT_WITH_COMMENT_FINDER, "")
            .replace(/<!--SR:.+?-->/g, "");
    }

    /**
     * Writes scheduling information to the data store.
     *
     * @param question
     * @returns
     */
    async writeSchedule(question: Question): Promise<void> {
        await this.write(question);
    }

    /**
     * Writes a question to the data store.
     *
     * @param question
     * @returns
     */
    async write(question: Question): Promise<void> {
        const fileText: string = await question.note.file.read();
        const newText: string = question.updateQuestionWithinNoteText(fileText, this.settings);
        await question.note.file.write(newText);
        question.hasChanged = false;
    }

    /**
     * Deletes a question from the data store.
     *
     * @param question
     * @returns
     */
    async delete(question: Question): Promise<void> {
        const fileText: string = await question.note.file.read();
        const originalText: string = question.questionText.original;
        const leftOver: string = question.getTextLeftAfterDeletion();
        const marked = MultiLineTextFinder.findAndReplace(
            fileText,
            originalText,
            leftOver + DELETION_MARK,
        );

        // Only write if note hasn't changed
        if (marked !== null) {
            const newText = this.removeTrailingEmptyLines(marked, question);
            await question.note.file.write(newText);
            question.note.shiftLineNumbers(question, countLines(newText) - countLines(fileText));
        }
    }

    /**
     * Removes the deletion mark together with the empty lines that trailed the deleted question.
     *
     * One empty line stays if, without it, the text above would become part of the front of the
     * multi-line or cloze card below.
     */
    private removeTrailingEmptyLines(markedText: string, deleted: Question): string {
        const [before, after] = markedText.split(DELETION_MARK);
        const rest = after.replace(/^(?:[ \t]*(?:\r?\n|$))+/, "");
        if (rest === "") return before;

        const lineAbove = before.trimEnd().split("\n").pop().trim();
        // A tag line may sit directly on a card, an inline card or a comment is never absorbed
        const isSafeAbove =
            /^(?:#[^\s#]+\s*)*$/.test(lineAbove) ||
            lineAbove.endsWith("-->") ||
            lineAbove.includes(this.settings.singleLineCardSeparator);
        const cardBelow = deleted.note.questionList.find(
            (q) => q.lineNo > deleted.parsedQuestionInfo.lastLineNum,
        );
        const needsSeparator =
            !before.endsWith("\n\n") &&
            !isSafeAbove &&
            cardBelow !== undefined &&
            cardBelow.questionType !== CardType.SingleLineBasic &&
            cardBelow.questionType !== CardType.SingleLineReversed &&
            rest.startsWith(cardBelow.questionText.original.split("\n")[0]);

        // Text kept from the deleted question (a tag line) has no line break of its own yet
        const lineBreak = before === "" || before.endsWith("\n") ? "" : "\n";
        return before + lineBreak + (needsSeparator ? "\n" : "") + rest;
    }
}
