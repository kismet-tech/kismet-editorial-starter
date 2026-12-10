'use client';

/**
 * The booking confirmation for Kismet's checkout redirect (KIS-24204, plan on KIS-23696).
 * The link carries `reservationId` and `confirmationId`. This sends both to the site's own
 * route (/api/kismet/booking-status, POST), which asks Kismet with the server key, and shows
 * the answer with the BookingConfirmation Fixture. The guest is not signed in.
 *
 * - Kismet knows the booking: its real state (confirmed, awaiting confirmation, cancelled,
 *   unavailable).
 * - Kismet does not know it: the "could not verify" view. Never a status from the link.
 * - Kismet cannot be reached: the Fixture's "Try again" view.
 */
import type { ReactNode } from 'react';
import type { BookingStatus } from '@kismet-tech/sdk/entities';
import { useBookingStatus } from '@kismet-tech/sdk/react';
import {
    BookingConfirmation,
    type BookingConfirmationPropertyDetails,
    type BookingConfirmationSiteSupport,
} from '@kismet-tech/fixtures';

/** The two ids Kismet's checkout puts in the confirmation page link. */
export type CheckoutRedirectBookingIds = {
    readonly reservationId: string;
    readonly confirmationId: string;
};

/** Kismet has no booking from this site's checkout for the link's ids. */
class BookingNotFoundForLinkError extends Error {}

/**
 * `useBookingStatus` passes one string to its reader. The two ids ride in it as JSON, so the
 * reader stays one stable function.
 */
async function readBookingStatusForCheckoutRedirect(
    serializedCheckoutRedirectBookingIds: string
): Promise<BookingStatus> {
    const bookingStatusResponse = await fetch('/api/kismet/booking-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: serializedCheckoutRedirectBookingIds,
        cache: 'no-store',
    });
    if (bookingStatusResponse.status === 404) throw new BookingNotFoundForLinkError();
    if (!bookingStatusResponse.ok) {
        throw new Error(`Booking status read failed (${bookingStatusResponse.status})`);
    }
    return (await bookingStatusResponse.json()) as BookingStatus;
}

export function BookingConfirmationFromCheckoutRedirect({
    checkoutRedirectBookingIds,
    catalogProperty,
    siteSupport,
    bookingNotVerifiedView,
}: {
    checkoutRedirectBookingIds: CheckoutRedirectBookingIds;
    /** Catalog details for the home the link names; used only when the status names the same slug. */
    catalogProperty: (BookingConfirmationPropertyDetails & { readonly slug: string }) | null;
    siteSupport: BookingConfirmationSiteSupport;
    bookingNotVerifiedView: ReactNode;
}) {
    const bookingStatusRead = useBookingStatus({
        statusToken: JSON.stringify({
            reservationId: checkoutRedirectBookingIds.reservationId,
            confirmationId: checkoutRedirectBookingIds.confirmationId,
        }),
        readBookingStatus: readBookingStatusForCheckoutRedirect,
    });
    if (
        bookingStatusRead.phase === 'error' &&
        bookingStatusRead.error instanceof BookingNotFoundForLinkError
    ) {
        return <>{bookingNotVerifiedView}</>;
    }
    // The link's slug is a hint; the status is the truth, so its photo must match its home.
    const propertyMatchingStatus =
        bookingStatusRead.phase === 'ready' &&
        catalogProperty?.slug === bookingStatusRead.status.vacationRental.slug
            ? catalogProperty
            : null;
    return (
        <BookingConfirmation
            bookingStatusRead={bookingStatusRead}
            property={propertyMatchingStatus}
            siteSupport={siteSupport}
            className="booking-confirmation-page"
        />
    );
}
