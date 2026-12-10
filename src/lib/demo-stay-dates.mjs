/**
 * Rolling demo stay dates for the fixtures starter's dated demo routes
 * (Linear KIS-21577): the previous hard-coded literals (check-in
 * 2026-10-10) expired, and the Kismet API refuses past check-ins
 * ("checkIn must be today or later"), so every clone of this starter
 * 500s on the property and availability demo routes once the dates pass.
 *
 * `demoStayDates()` returns a demo stay that is always valid-shaped:
 * check-in DEMO_STAY_LEAD_DAYS days from today, a DEMO_STAY_NIGHTS-night
 * stay. All arithmetic is UTC on the calendar date, so the result is
 * stable no matter the server's time zone or DST.
 *
 * Pure module on purpose — no SDK import, so the node --test suite
 * exercises it directly with a fixed clock. Guest-provided dates never
 * pass through here: only the starter's demo defaults roll forward.
 */

/** Days from today until the demo check-in. */
export const DEMO_STAY_LEAD_DAYS = 21;

/** Nights between the demo check-in and the demo check-out. */
export const DEMO_STAY_NIGHTS = 3;

const millisecondsPerUtcDay = 24 * 60 * 60 * 1000;

/** `YYYY-MM-DD` — the format stay params use — from a UTC day timestamp. */
function isoCalendarDateFromUtcDayTimestamp(utcDayTimestamp) {
    return new Date(utcDayTimestamp).toISOString().slice(0, 10);
}

/**
 * The starter's rolling demo stay: an always-future check-in 21 days out
 * and a check-out 3 nights later. `now` defaults to the real clock; tests
 * pass a fixed Date to prove month, year and February rollovers.
 */
export function demoStayDates(now = new Date()) {
    const todayUtcDayTimestamp = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
    );
    const checkInUtcDayTimestamp =
        todayUtcDayTimestamp + DEMO_STAY_LEAD_DAYS * millisecondsPerUtcDay;
    const checkOutUtcDayTimestamp =
        checkInUtcDayTimestamp + DEMO_STAY_NIGHTS * millisecondsPerUtcDay;
    return {
        checkIn: isoCalendarDateFromUtcDayTimestamp(checkInUtcDayTimestamp),
        checkOut: isoCalendarDateFromUtcDayTimestamp(checkOutUtcDayTimestamp),
    };
}
