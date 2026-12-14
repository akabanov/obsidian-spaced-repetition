import moment from "moment";
import { State } from "ts-fsrs";

import { DEFAULT_SETTINGS } from "src/data/settings";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { alignElapsedDaysToLogicalDays } from "src/scheduling/algorithms/fsrs/fsrs-helpers";
import { RepItemScheduleInfoFsrs } from "src/scheduling/algorithms/fsrs/rep-item-schedule-info-fsrs";
import { SrsAlgorithmFsrs } from "src/scheduling/algorithms/fsrs/sr-algorithm-fsrs";
import { CardDueDateHistogram } from "src/scheduling/due-date-histogram";
import { globalDateProvider, setupStaticDateProviderAt } from "src/utils/dates";

const BOUNDARY_4AM = { hour: 4, minute: 0, second: 0 };

function reviewCard(due: string, interval: number, lastReview: string, state = State.Review) {
    return new RepItemScheduleInfoFsrs(
        moment(due),
        interval,
        5.5,
        interval,
        state,
        3,
        0,
        0,
        moment(lastReview),
    );
}

function dueAt(now: string, card: RepItemScheduleInfoFsrs, boundary = BOUNDARY_4AM): boolean {
    setupStaticDateProviderAt(moment(now), boundary);
    return card.isDue();
}

describe("FSRS due-ness honours the start of day", () => {
    // Reviewed 2026-12-14 21:00 with a 1 day interval => stored due is 2026-12-15 21:00.
    const card = () => reviewCard("2026-12-15T21:00:00", 1, "2026-12-14T21:00:00");

    test("a day-scale card is not due on the day it was reviewed", () => {
        expect(dueAt("2026-12-14T22:00:00", card())).toBe(false);
        expect(dueAt("2026-12-15T03:59:59", card())).toBe(false); // still the same logical day
    });

    test("a day-scale card is due from the start of its due day, not from its due time", () => {
        expect(dueAt("2026-12-15T04:00:00", card())).toBe(true);
        expect(dueAt("2026-12-15T08:00:00", card())).toBe(true);
        expect(dueAt("2026-12-15T21:00:00", card())).toBe(true);
    });

    test("overdue cards stay due", () => {
        expect(dueAt("2026-12-20T05:00:00", card())).toBe(true);
    });

    test("without a start of day the card is due from midnight of its due day", () => {
        expect(dueAt("2026-12-14T23:59:59", card(), null)).toBe(false);
        expect(dueAt("2026-12-15T00:00:00", card(), null)).toBe(true);
    });

    test("a review before the boundary counts for the previous logical day", () => {
        // Reviewed 02:00 (logical day 12-13) with a 1 day interval => due logical day 12-14.
        const early = reviewCard("2026-12-15T02:00:00", 1, "2026-12-14T02:00:00");
        expect(dueAt("2026-12-14T03:00:00", early)).toBe(false);
        expect(dueAt("2026-12-14T04:00:00", early)).toBe(true);
    });

    test("multi-day intervals are due on the morning of the due day only", () => {
        const c = reviewCard("2026-12-27T14:00:07", 13, "2026-12-14T14:00:07");
        expect(dueAt("2026-12-26T23:00:00", c)).toBe(false);
        expect(dueAt("2026-12-27T03:00:00", c)).toBe(false);
        expect(dueAt("2026-12-27T04:00:00", c)).toBe(true);
    });
});

describe("minute-scale learning steps keep their exact due time", () => {
    test.each([State.Learning, State.Relearning])("%s card", (state) => {
        const c = reviewCard("2026-12-15T10:10:00", 0, "2026-12-15T10:00:00", state);
        expect(dueAt("2026-12-15T10:09:59", c)).toBe(false);
        expect(dueAt("2026-12-15T10:10:00", c)).toBe(true);
    });

    test("answering Again / Hard / Good on a new card yields minute-scale intervals", () => {
        setupStaticDateProviderAt(moment("2026-12-14T21:00:00"), BOUNDARY_4AM);
        const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
        for (const response of [ReviewResponse.Again, ReviewResponse.Hard, ReviewResponse.Good]) {
            const r = algorithm.cardGetNewSchedule(response, "n.md", new CardDueDateHistogram());
            expect(r.interval).toBe(0);
            const minutes = (r.dueDateAsUnix - globalDateProvider.now.valueOf()) / 60000;
            expect(minutes).toBeGreaterThanOrEqual(1);
            expect(minutes).toBeLessThan(24 * 60);
            expect(r.isDue()).toBe(false); // not before its step elapsed
        }
    });

    test("lapsing a review card sends it to a minute-scale relearning step", () => {
        setupStaticDateProviderAt(moment("2026-12-15T09:00:00"), BOUNDARY_4AM);
        const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
        const r = algorithm.cardCalcUpdatedSchedule(
            ReviewResponse.Again,
            reviewCard("2026-12-15T21:00:00", 1, "2026-12-14T21:00:00"),
            new CardDueDateHistogram(),
        ) as RepItemScheduleInfoFsrs;
        expect(r.state).toBe(State.Relearning);
        expect(r.interval).toBe(0);
        expect(r.dueDateAsUnix - globalDateProvider.now.valueOf()).toBeLessThan(60 * 60000);
    });
});

describe("elapsed days are counted in logical days", () => {
    test("align: a morning review of yesterday-evening's card is one whole day later", () => {
        setupStaticDateProviderAt(moment("2026-12-15T08:00:00"), BOUNDARY_4AM);
        const input = reviewCard("2026-12-15T21:00:00", 1, "2026-12-14T21:00:00").toFsrsCardInput();
        const aligned = alignElapsedDaysToLogicalDays(input, globalDateProvider.now);
        expect(aligned.elapsed_days).toBe(1);
        const gapDays =
            (globalDateProvider.now.valueOf() - +new Date(aligned.last_review)) / 864e5;
        expect(gapDays).toBe(1);
    });

    test("align: reviews on the same logical day are 0 days apart", () => {
        setupStaticDateProviderAt(moment("2026-12-15T03:30:00"), BOUNDARY_4AM);
        const input = reviewCard("2026-12-15T10:00:00", 1, "2026-12-14T22:00:00").toFsrsCardInput();
        expect(alignElapsedDaysToLogicalDays(input, globalDateProvider.now).elapsed_days).toBe(0);
    });

    // Regression: ts-fsrs diffs *UTC* calendar dates. In a UTC+4 zone, 21:00 local on the 14th is
    // 17:00Z and 03:00 local on the 15th is 23:00Z on the *14th*, i.e. 0 elapsed days and the
    // library takes its same-day (short-term stability) path. Times are built in local time so the
    // test is meaningful in any zone; run it with TZ=Asia/Tbilisi to exercise the bug (the repo's
    // jest config pins TZ=UTC, where UTC and local dates coincide).
    test("a 03:00 review of a card reviewed at 21:00 the day before is a day-scale review", () => {
        const lastReview = "2026-12-14T21:00:00";
        const due = "2026-12-15T21:00:00";
        setupStaticDateProviderAt(moment("2026-12-15T03:00:00"), { hour: 0, minute: 0, second: 0 });

        const input = reviewCard(due, 1, lastReview).toFsrsCardInput();
        expect(alignElapsedDaysToLogicalDays(input, globalDateProvider.now).elapsed_days).toBe(1);

        // Same card, reviewed exactly 24h later on the evening of the 15th (unambiguously 1 day).
        const review = (nowStr: string) => {
            setupStaticDateProviderAt(moment(nowStr), { hour: 0, minute: 0, second: 0 });
            return new SrsAlgorithmFsrs(DEFAULT_SETTINGS).cardCalcUpdatedSchedule(
                ReviewResponse.Good,
                reviewCard(due, 1, lastReview),
                new CardDueDateHistogram(),
            ) as RepItemScheduleInfoFsrs;
        };
        const early = review("2026-12-15T03:00:00");
        const evening = review("2026-12-15T21:00:00");
        expect(early.stability).toBeCloseTo(evening.stability, 6);
        expect(early.interval).toBe(evening.interval);
    });
});
