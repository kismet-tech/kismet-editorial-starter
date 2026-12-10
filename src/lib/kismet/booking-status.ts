/**
 * Booking status reads for the confirmation page (KIS-23696; SDK BookingStatus contract
 * KIS-22363). Both reads use the site's server key and never run in the browser.
 *
 * 1. By status token (`client.booking.status`): a link that carries `#statusToken=…`.
 * 2. By the checkout redirect's ids (KIS-24204, plan on KIS-23696): Kismet's checkout sends
 *    the guest here with `reservationId` and `confirmationId` in the link. Kismet answers the
 *    real status for a TEST or LIVE key when the booking was made through this site's own
 *    Kismet checkout (Developer API getCheckoutBookingStatus, KIS-24201). Any other link is
 *    "not found": the page then says it could not verify the booking. It never guesses.
 *
 * Test data (KISMET_DATA_MODE=test) has no status service: a `test-<name>` token returns the
 * SDK's own BOOKING_STATUS_TEST_FIXTURES entry (`test-confirmed`,
 * `test-awaiting-confirmation`, …) so a developer can see each state locally. Live data
 * never answers test tokens, on any host.
 */
import 'server-only';

import { BookingStatusSchema, type BookingStatus } from '@kismet-tech/sdk/entities';
import { BOOKING_STATUS_TEST_FIXTURES } from '@kismet-tech/sdk/testing';
import { kismetDataConfig } from './config';
import { dataMode, getDataClient } from './data';

const TEST_BOOKING_STATUS_TOKEN_PREFIX = 'test-';
const CHECKOUT_BOOKING_STATUS_PATH = '/developer/checkout-bookings/status';

/** The two ids Kismet's checkout puts in the confirmation page link. */
export type CheckoutRedirectBookingIds = {
    readonly reservationId: string;
    readonly confirmationId: string;
};

/** Kismet could not be reached or answered with an error that is not "not found". */
export class BookingStatusUnavailableError extends Error {
    constructor(readonly kismetResponseStatus: number) {
        super(`Kismet booking status read failed (${kismetResponseStatus})`);
        this.name = 'BookingStatusUnavailableError';
    }
}

/** "test-cancelled-fully-refunded" → "cancelledFullyRefunded". */
function testBookingStatusFixtureName(statusToken: string): string | null {
    if (!statusToken.startsWith(TEST_BOOKING_STATUS_TOKEN_PREFIX)) return null;
    const kebabFixtureName = statusToken.slice(TEST_BOOKING_STATUS_TOKEN_PREFIX.length);
    return kebabFixtureName.replace(/-([a-z])/g, (_match, nextLetter: string) =>
        nextLetter.toUpperCase()
    );
}

function testBookingStatusForToken(statusToken: string): BookingStatus | null {
    const testFixtureName = testBookingStatusFixtureName(statusToken);
    if (!testFixtureName || !Object.hasOwn(BOOKING_STATUS_TEST_FIXTURES, testFixtureName)) {
        return null;
    }
    return BOOKING_STATUS_TEST_FIXTURES[
        testFixtureName as keyof typeof BOOKING_STATUS_TEST_FIXTURES
    ];
}

/** The booking's status, or null when test data has no status for this token. */
export async function readBookingStatusForToken(
    statusToken: string
): Promise<BookingStatus | null> {
    if (dataMode !== 'live') return testBookingStatusForToken(statusToken);
    const liveDataClient = await getDataClient();
    return liveDataClient.booking.status({ statusToken });
}

/**
 * The real status of the booking the checkout redirect link names, or null when Kismet does
 * not know a booking with these ids from this site's checkout. Test data has no bookings.
 */
export async function readBookingStatusForCheckoutRedirect(
    checkoutRedirectBookingIds: CheckoutRedirectBookingIds
): Promise<BookingStatus | null> {
    if (dataMode !== 'live') return null;
    const kismetResponse = await fetch(
        `${kismetDataConfig.baseUrl}${CHECKOUT_BOOKING_STATUS_PATH}`,
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${kismetDataConfig.apiKey}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(checkoutRedirectBookingIds),
            cache: 'no-store',
        }
    );
    if (kismetResponse.status === 404) return null;
    if (!kismetResponse.ok) throw new BookingStatusUnavailableError(kismetResponse.status);
    return BookingStatusSchema.parse(await kismetResponse.json());
}
