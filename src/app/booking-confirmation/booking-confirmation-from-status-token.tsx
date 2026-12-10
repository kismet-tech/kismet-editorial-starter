'use client';

/**
 * The live booking confirmation (KIS-23696): Kismet's checkout lands the guest on
 * /booking-confirmation#statusToken=…; this reads the token from the hash, polls the booking
 * status through /api/kismet/booking-status (SDK `useBookingStatus`) and renders the
 * BookingConfirmation Fixture in every state.
 *
 * A link without a token (KIS-24204, plan on KIS-23696):
 *   - with the checkout redirect's `reservationId` and `confirmationId`: the real status read
 *     by those ids (./booking-confirmation-from-checkout-redirect.tsx);
 *   - without them: the view the server chose (could not verify, or the bare-visit fallback).
 * No view here builds a status from the link.
 */
import { useSyncExternalStore, type ReactNode } from 'react';
import { BOOKING_STATUS_TOKEN_HEADER, parseBookingConfirmationStatusToken } from '@kismet-tech/sdk';
import type { BookingStatus } from '@kismet-tech/sdk/entities';
import { useBookingStatus } from '@kismet-tech/sdk/react';
import {
    BookingConfirmation,
    type BookingConfirmationPropertyDetails,
    type BookingConfirmationSiteSupport,
} from '@kismet-tech/fixtures';
import '@kismet-tech/fixtures/booking-confirmation.css';
import './booking-confirmation-theme.css';
import {
    BookingConfirmationFromCheckoutRedirect,
    type CheckoutRedirectBookingIds,
} from './booking-confirmation-from-checkout-redirect';

/** Catalog details for the property named in the redirect; used only when the status names the same slug. */
export type BookingConfirmationCatalogProperty = BookingConfirmationPropertyDetails & {
    readonly slug: string;
};

const bookingConfirmationSiteSupport: BookingConfirmationSiteSupport = {
    phoneDisplay: null,
    messageHref: '/contact',
};

function subscribeToHashChanges(onHashChange: () => void) {
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
}

const readStatusTokenFromHash = () => parseBookingConfirmationStatusToken(window.location.hash);
// The server never sees the hash: undefined means "not read yet", shown as the loading view.
const readStatusTokenOnServer = () => undefined;

async function readBookingStatusFromSiteRoute(statusToken: string): Promise<BookingStatus> {
    const bookingStatusResponse = await fetch('/api/kismet/booking-status', {
        headers: { [BOOKING_STATUS_TOKEN_HEADER]: statusToken },
        cache: 'no-store',
    });
    if (!bookingStatusResponse.ok) {
        throw new Error(`Booking status read failed (${bookingStatusResponse.status})`);
    }
    return (await bookingStatusResponse.json()) as BookingStatus;
}

function BookingConfirmationForStatusToken({
    statusToken,
    catalogProperty,
}: {
    statusToken: string;
    catalogProperty: BookingConfirmationCatalogProperty | null;
}) {
    const bookingStatusRead = useBookingStatus({
        statusToken,
        readBookingStatus: readBookingStatusFromSiteRoute,
    });
    // The redirect's slug is a hint; the status is the truth, so its photo must match its home.
    const propertyMatchingStatus =
        bookingStatusRead.phase === 'ready' &&
        catalogProperty?.slug === bookingStatusRead.status.vacationRental.slug
            ? catalogProperty
            : null;
    return (
        <BookingConfirmation
            bookingStatusRead={bookingStatusRead}
            property={propertyMatchingStatus}
            siteSupport={bookingConfirmationSiteSupport}
            className="booking-confirmation-page"
        />
    );
}

export function BookingConfirmationFromStatusToken({
    catalogProperty,
    checkoutRedirectBookingIds,
    bookingNotVerifiedView,
    withoutBookingReference,
}: {
    catalogProperty: BookingConfirmationCatalogProperty | null;
    /** The checkout redirect's two ids, when the link has both. */
    checkoutRedirectBookingIds: CheckoutRedirectBookingIds | null;
    /** Shown when Kismet does not know a booking for the link's ids. */
    bookingNotVerifiedView: ReactNode;
    /** Shown when the link has no status token and no pair of ids. */
    withoutBookingReference: ReactNode;
}) {
    const statusToken = useSyncExternalStore<string | null | undefined>(
        subscribeToHashChanges,
        readStatusTokenFromHash,
        readStatusTokenOnServer
    );
    if (statusToken === undefined) {
        // This is the server's HTML (crawlers, the go-live check), so it carries the page's <h1>.
        return (
            <>
                <h1 className="booking-confirmation-loading-heading">Booking confirmation</h1>
                <BookingConfirmation
                    bookingStatusRead={{ phase: 'loading' }}
                    siteSupport={bookingConfirmationSiteSupport}
                    className="booking-confirmation-page"
                />
            </>
        );
    }
    if (statusToken === null) {
        if (!checkoutRedirectBookingIds) return <>{withoutBookingReference}</>;
        return (
            <BookingConfirmationFromCheckoutRedirect
                checkoutRedirectBookingIds={checkoutRedirectBookingIds}
                catalogProperty={catalogProperty}
                siteSupport={bookingConfirmationSiteSupport}
                bookingNotVerifiedView={bookingNotVerifiedView}
            />
        );
    }
    return (
        <BookingConfirmationForStatusToken
            statusToken={statusToken}
            catalogProperty={catalogProperty}
        />
    );
}
