/**
 * Canonical stay-query adoption for the fixtures starter (Linear KIS-17819).
 *
 * Reference: KIS-17817 — the SDK stay-query contract (`packages/sdk/src/url-builders/stay-selection-url.ts`)
 * and epic KIS-17832. Every stay URL read and write in this starter goes
 * through the SDK's `parseStayQuery` / `stayQueryToSearchParams` — never raw
 * `searchParams` access — so dates, guests, sort and view survive reloads,
 * shared links and the move to a property page under ONE canonical key set
 * (the `StayUrlParam` enum).
 *
 * Sort wiring (Linear KIS-17774; contract: KIS-17770 — the SDK's canonical
 * sort options): the list call receives the requested `SortKey` so ordering
 * happens server-side across the full set, and dated result sets order
 * through the SDK's `sortVacationRentals` with unavailable rentals last.
 */
import {
    parseStayQuery,
    sortVacationRentals,
    stayQueryToSearchParams,
    type ParsedStayQuery,
    type SortKey,
    type SortableVacationRental,
} from '@kismet-tech/sdk';
import type { CollectionAvailability, VacationRentalSummary } from '@kismet-tech/sdk';
import { canonicalStayQueryRedirectTarget } from './stay-query-canonical-search.mjs';
import {
    availabilityByRentalSlugFromAvailabilityResults,
    datedPricesByRentalSlugFromAvailabilityResults,
} from './stay-sort-order.mjs';

/** Next.js App Router `searchParams`, exactly as a page receives them. */
export type PageSearchParameters = Record<string, string | string[] | undefined>;

/** Parse a page's raw search parameters into the canonical stay query. */
export function stayQueryFromPage(searchParameters: PageSearchParameters): ParsedStayQuery {
    return parseStayQuery(searchParameters);
}

/**
 * Server-side canonicalization for the results page (Linear KIS-17939): the
 * redirect target when the raw query differs from its canonical
 * `stayQueryToSearchParams` form — empty native-form values (`group=`,
 * `pets=`), defaults the canonical form omits, or non-canonical keys — or
 * null when the raw query already is canonical and the page can render.
 * Call before any data fetch; the redirect keeps the stay-query contract
 * intact for submissions that race hydration or run without JavaScript.
 */
export function canonicalStayQueryRedirectFromPage(
    searchParameters: PageSearchParameters
): string | null {
    const parsedStayQuery = stayQueryFromPage(searchParameters);
    const canonicalStaySearch = stayQueryToSearchParams(parsedStayQuery).toString();
    return canonicalStayQueryRedirectTarget(searchParameters, canonicalStaySearch);
}

/**
 * The data-client list options implied by the canonical stay query, sort
 * included (Linear KIS-17774; SDK contract KIS-17770): the list endpoint
 * owns ordering server-side across the full set — the cursor keeps the sort
 * — so the requested `SortKey` rides to `vacationRental.list` instead of any
 * page-local reorder. `guests` is the requested party size, applied as the
 * minimum capacity filter; any `pets` count (1 or more) maps to the client's
 * `petsAllowed: true` flag.
 */
export function vacationRentalListOptionsFromStayQuery(stayQuery: ParsedStayQuery) {
    return {
        ...(stayQuery.group ? { group: stayQuery.group } : {}),
        ...(stayQuery.guests > 0 ? { minGuests: stayQuery.guests } : {}),
        ...(stayQuery.pets !== undefined ? { petsAllowed: true } : {}),
        sort: stayQuery.sort,
    };
}

/**
 * Order a result set for the canonical stay query (Linear KIS-17774; SDK
 * contract KIS-17770). Without dates the data client's server-side order IS
 * the answer. A dated stay joins its `availability.get` rows — stay totals
 * and tristate availability flags — onto the list rows and orders through
 * the SDK's `sortVacationRentals`: dated totals win over nightly-from
 * prices, explicitly unavailable rentals sort last, unknown availability
 * never demotes a rental.
 */
export function orderedVacationRentalsFromStayResults(
    vacationRentals: readonly VacationRentalSummary[],
    datedAvailability: CollectionAvailability | undefined,
    staySortKey: SortKey
): VacationRentalSummary[] {
    if (!datedAvailability) return [...vacationRentals];
    const availabilityByRentalSlug = availabilityByRentalSlugFromAvailabilityResults(
        datedAvailability.data
    );
    const datedPricesByRentalSlug = datedPricesByRentalSlugFromAvailabilityResults(
        datedAvailability.data
    );
    const joinedVacationRentals = vacationRentals.map(
        (vacationRental): VacationRentalSummary & SortableVacationRental => ({
            ...vacationRental,
            ...(availabilityByRentalSlug.has(vacationRental.slug)
                ? { available: availabilityByRentalSlug.get(vacationRental.slug) }
                : {}),
            ...(datedPricesByRentalSlug.has(vacationRental.slug)
                ? {
                      display: {
                          totalBeforeTaxMinor: datedPricesByRentalSlug.get(
                              vacationRental.slug
                          ) as number,
                      },
                  }
                : {}),
        })
    );
    return sortVacationRentals(joinedVacationRentals, staySortKey, datedPricesByRentalSlug);
}

/** Dated editorial results exclude explicit misses while preserving unknown availability. */
export function availableOrUnknownRentals(
    rentals: VacationRentalSummary[],
    availability?: CollectionAvailability
): VacationRentalSummary[] {
    if (!availability) return rentals;
    const states = availabilityByRentalSlugFromAvailabilityResults(availability.data);
    return rentals.filter(({ slug }) => states.get(slug) !== false);
}
