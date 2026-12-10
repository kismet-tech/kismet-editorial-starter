/**
 * The Fixtures booking rail's data (KIS-18814, kismet-elements #944): read from this
 * site's own routes, never kismet.travel. Pass both loaders — an omitted one falls back
 * to kismet.travel.
 */
import type {
    BookableProductBookingRailDataLoaders,
    BookableProductStayPriceLoader,
} from '@kismet-tech/fixtures';

type RailCalendarLoader = NonNullable<BookableProductBookingRailDataLoaders['loadCalendar']>;
type RailStayTotalLoader = NonNullable<BookableProductBookingRailDataLoaders['loadStayTotal']>;

/** The home's calendar through /api/vr/[slug]/calendar (SDK getVacationRentalCalendar). */
export const loadBookingRailCalendar: RailCalendarLoader = async (slug, { signal }) => {
    const calendarResponse = await fetch(`/api/vr/${encodeURIComponent(slug)}/calendar`, {
        signal,
    });
    if (!calendarResponse.ok) throw new Error('The booking calendar is unavailable.');
    return calendarResponse.json();
};

/** The starter has no fee-inclusive stay-price authority; keep the rail honest. */
export const loadBookingRailStayPrice: BookableProductStayPriceLoader = async () => ({
    status: 'unknown',
});

/**
 * No all-in total: the SDK offers indicative before-tax pricing only, never a checkout
 * quote, so the rail keeps its nightly estimate instead of printing a total with taxes.
 */
export const loadBookingRailStayTotal: RailStayTotalLoader = async () => null;
