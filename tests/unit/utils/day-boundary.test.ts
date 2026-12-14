import moment from "moment";

import { LiveDateProvider, StaticDateProvider } from "src/utils/dates";

const at = (iso: string) => moment(iso); // jest runs with TZ=UTC

describe.each([
    ["StaticDateProvider", (m: moment.Moment) => new StaticDateProvider(m)],
    ["LiveDateProvider (frozen clock)", (m: moment.Moment) => frozenLive(m)],
])("start of day with %s", (_name, make) => {
    const boundary = { hour: 4, minute: 0, second: 0 };

    test("before the boundary still belongs to the previous logical day", () => {
        const p = make(at("2026-12-14T03:59:59"));
        p.setDayBoundary(boundary);
        expect(p.today.format("YYYY-MM-DD")).toBe("2026-12-13");
        expect(p.nextDayStart.format()).toBe(at("2026-12-14T04:00:00").format());
    });

    test("at and after the boundary the new logical day has started", () => {
        for (const iso of ["2026-12-14T04:00:00", "2026-12-14T23:59:59"]) {
            const p = make(at(iso));
            p.setDayBoundary(boundary);
            expect(p.today.format("YYYY-MM-DD")).toBe("2026-12-14");
            expect(p.nextDayStart.format()).toBe(at("2026-12-15T04:00:00").format());
        }
    });

    test("boundaries with only some non-zero fields are honoured", () => {
        for (const b of [
            { hour: 4, minute: 0, second: 0 },
            { hour: 0, minute: 30, second: 0 },
            { hour: 4, minute: 30, second: 0 },
            { hour: 0, minute: 0, second: 10 },
        ]) {
            const p = make(at("2026-12-14T00:00:05"));
            p.setDayBoundary(b);
            const started = at("2026-12-14T00:00:05").isBefore(
                at("2026-12-14T00:00:00").hour(b.hour).minute(b.minute).second(b.second),
            );
            expect(p.today.format("YYYY-MM-DD")).toBe(started ? "2026-12-13" : "2026-12-14");
        }
    });

    test("midnight / no boundary means the calendar day", () => {
        const p = make(at("2026-12-14T00:00:00"));
        expect(p.today.format("YYYY-MM-DD")).toBe("2026-12-14");
        expect(p.nextDayStart.format()).toBe(at("2026-12-15T00:00:00").format());
        p.setDayBoundary({ hour: 0, minute: 0, second: 0 });
        expect(p.today.format("YYYY-MM-DD")).toBe("2026-12-14");
        expect(p.nextDayStart.format()).toBe(at("2026-12-15T00:00:00").format());
    });

    test("logicalDayNumber counts whole logical days", () => {
        const p = make(at("2026-12-14T12:00:00"));
        p.setDayBoundary(boundary);
        const n = (iso: string) => p.logicalDayNumber(at(iso));
        expect(n("2026-12-14T21:00:00") - n("2026-12-14T03:00:00")).toBe(1);
        expect(n("2026-12-15T03:59:59") - n("2026-12-14T21:00:00")).toBe(0);
        expect(n("2026-12-15T04:00:00") - n("2026-12-14T21:00:00")).toBe(1);
        expect(n("2027-01-01T05:00:00") - n("2026-12-31T05:00:00")).toBe(1);
    });
});

function frozenLive(m: moment.Moment): LiveDateProvider {
    const p = new LiveDateProvider();
    Object.defineProperty(p, "now", { get: () => m.clone() });
    // LiveDateProvider.today/nextDayStart read the wall clock, so freeze it.
    jest.useFakeTimers().setSystemTime(m.toDate());
    return p;
}

afterEach(() => jest.useRealTimers());
