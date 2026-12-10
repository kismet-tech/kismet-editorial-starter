/**
 * Same-origin booking status reads for /booking-confirmation (KIS-23696). Both read with the
 * server key and are never cached, because a booking's state changes (the host confirms, a
 * cancel).
 *
 * GET:  the browser sends the status token from the URL hash in the SDK's token header (never
 *       in the URL, so it stays out of access logs).
 * POST: the browser sends the two ids from the checkout redirect link, `reservationId` and
 *       `confirmationId` (KIS-24204, plan on KIS-23696). Kismet answers the real status only
 *       for a booking made through this site's own checkout; anything else is 404 here and
 *       the page says it could not verify the booking.
 */
import { BOOKING_STATUS_TOKEN_HEADER } from '@kismet-tech/sdk';
import { KismetApiError } from '@kismet-tech/sdk/server';
import {
    readBookingStatusForCheckoutRedirect,
    readBookingStatusForToken,
} from '@/lib/kismet/booking-status';

export const dynamic = 'force-dynamic';

const noStoreHeaders = { 'Cache-Control': 'no-store' };
const CHECKOUT_REDIRECT_ID_MAXIMUM_LENGTH = 255;

const jsonError = (error: string, status: number) =>
    Response.json({ error }, { status, headers: noStoreHeaders });

export async function GET(request: Request) {
    const statusToken = request.headers.get(BOOKING_STATUS_TOKEN_HEADER)?.trim();
    if (!statusToken) return jsonError('missing_status_token', 400);
    try {
        const bookingStatus = await readBookingStatusForToken(statusToken);
        if (!bookingStatus) return jsonError('unknown_status_token', 404);
        return Response.json(bookingStatus, { headers: noStoreHeaders });
    } catch (error) {
        // An expired or foreign token is the guest's link, not a server fault.
        if (error instanceof KismetApiError && [401, 403, 404].includes(error.status)) {
            return jsonError('unknown_status_token', 404);
        }
        return jsonError('booking_status_unavailable', 502);
    }
}

function checkoutRedirectId(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const trimmedValue = value.trim();
    return trimmedValue && trimmedValue.length <= CHECKOUT_REDIRECT_ID_MAXIMUM_LENGTH
        ? trimmedValue
        : null;
}

export async function POST(request: Request) {
    const requestBody = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const reservationId = checkoutRedirectId(requestBody?.reservationId);
    const confirmationId = checkoutRedirectId(requestBody?.confirmationId);
    if (!reservationId || !confirmationId) return jsonError('missing_booking_ids', 400);
    try {
        const bookingStatus = await readBookingStatusForCheckoutRedirect({
            reservationId,
            confirmationId,
        });
        if (!bookingStatus) return jsonError('booking_not_found', 404);
        return Response.json(bookingStatus, { headers: noStoreHeaders });
    } catch {
        // A refused key or an outage is not "not found": the page offers Try again.
        return jsonError('booking_status_unavailable', 502);
    }
}
