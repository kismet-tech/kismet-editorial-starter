/**
 * Dated-availability join for canonical sort ordering (Linear KIS-17774;
 * contract: KIS-17770 — the SDK's `sortVacationRentals` owns ordering for
 * dated and availability-shaped lists).
 *
 * `vacationRental.list` orders the whole set server-side (the cursor keeps
 * the sort), but a dated stay's ordering inputs — the stay total and the
 * tristate availability flag — exist only on `vacationRental.availability.get`
 * rows. The results page joins those onto its list rows and orders through
 * the SDK helper, so unavailable homes sort last and dated totals win over
 * nightly-from prices.
 *
 * Pure module on purpose: no SDK import, so the node --test suite exercises
 * it directly. The typed SDK composition that calls `sortVacationRentals`
 * lives in src/lib/stay-query.ts.
 */

/**
 * Dated stay totals in amountMinor keyed by rental slug — the starter's
 * `VacationRentalDatedPrices` payload. Rows without display pricing
 * (availability unknown) are omitted, so a nightly-from price never competes
 * with an absent stay total.
 */
export function datedPricesByRentalSlugFromAvailabilityResults(availabilityResults) {
    const datedPricesByRentalSlug = new Map();
    for (const availabilityResult of availabilityResults ?? []) {
        if (availabilityResult.display?.totalBeforeTaxMinor !== undefined) {
            datedPricesByRentalSlug.set(
                availabilityResult.slug,
                availabilityResult.display.totalBeforeTaxMinor
            );
        }
    }
    return datedPricesByRentalSlug;
}

/**
 * Tristate availability flags keyed by rental slug (`true`/`false`/`null`).
 * Missing entries mean the rental had no availability row — unknown
 * availability, which never demotes a rental.
 */
export function availabilityByRentalSlugFromAvailabilityResults(availabilityResults) {
    const availabilityByRentalSlug = new Map();
    for (const availabilityResult of availabilityResults ?? []) {
        availabilityByRentalSlug.set(availabilityResult.slug, availabilityResult.available);
    }
    return availabilityByRentalSlug;
}
