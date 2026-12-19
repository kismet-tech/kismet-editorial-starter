/**
 * Booking-confirmation surface (KIS-20729): the post-checkout landing route.
 *
 * The page shows the booking's REAL status from Kismet, never one built from the link
 * (KIS-23696, plan approved 2026-11-29; this change is KIS-24204):
 *   - `#statusToken=…` in the link: the status read by token
 *     (./booking-confirmation-from-status-token.tsx).
 *   - `reservationId` + `confirmationId` in the query (Kismet's checkout redirect): the status
 *     read by those ids (./booking-confirmation-from-checkout-redirect.tsx). Works on a TEST
 *     or LIVE key for a booking made through this site's own Kismet checkout. No sign-in.
 *   - a link Kismet does not know: "We could not verify this booking from this link."
 *   - a bare visit: a fallback with links home and to contact.
 * The query's `vrSlug` only picks the photo, and only when the status names the same home.
 *
 * Unlisted by contract: robots noindex, absent from sitemap.xml and llms.txt —
 * KIS-21298 carries that as exposure private. One definePageRoute pair drives
 * both surfaces; the validated query rides in the route key.
 * Reference: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 */
import Link from '@/components/site-link';
import { definePage, KismetPageExposure, KismetPageType } from '@kismet-tech/sdk';
import type { KismetNextPageBodyProps } from '@kismet-tech/sdk/next/server';
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import { getVacationRental } from '@/lib/kismet/data';
import { siteEntityHref } from '@/lib/kismet/links';
import {
    BookingConfirmationFromStatusToken,
    type BookingConfirmationCatalogProperty,
} from './booking-confirmation-from-status-token';
import type { CheckoutRedirectBookingIds } from './booking-confirmation-from-checkout-redirect';

type BookingConfirmationPageProps = {
    readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** What the definition carries to the body: nothing in it is shown as a booking fact. */
type BookingConfirmationVisit = {
    /** The two ids from Kismet's checkout redirect, when the link has both. */
    readonly checkoutRedirectBookingIds: CheckoutRedirectBookingIds | null;
    /** Photo, town and map point for the home the link names; null when not in the catalog. */
    readonly linkedPropertyCatalogDetails: BookingConfirmationCatalogProperty | null;
    /** True when the link carried any booking detail at all. */
    readonly linkCarriedBookingDetails: boolean;
};

const CHECKOUT_REDIRECT_ID_MAXIMUM_LENGTH = 255;

function firstQueryValue(queryValue: string | string[] | undefined) {
    return Array.isArray(queryValue) ? queryValue[0] : queryValue;
}

function checkoutRedirectId(rawQueryValue: string | undefined): string | null {
    const trimmedValue = rawQueryValue?.trim();
    return trimmedValue && trimmedValue.length <= CHECKOUT_REDIRECT_ID_MAXIMUM_LENGTH
        ? trimmedValue
        : null;
}

/** Catalog details come from the parsed entity, never from the URL beyond the slug. */
async function readLinkedPropertyCatalogDetails(
    rawPropertySlug: string | undefined
): Promise<BookingConfirmationCatalogProperty | null> {
    if (!rawPropertySlug) return null;
    const linkedVacationRental = await getVacationRental(rawPropertySlug);
    if (!linkedVacationRental) return null;
    return {
        slug: linkedVacationRental.slug,
        heroImageUrl: linkedVacationRental.media.hero?.url ?? null,
        heroImageAlternativeText: linkedVacationRental.media.hero?.alt ?? linkedVacationRental.name,
        locality: linkedVacationRental.location?.locality ?? null,
        region: linkedVacationRental.location?.region ?? null,
        geo: linkedVacationRental.location?.geo
            ? {
                  latitude: linkedVacationRental.location.geo.latitude,
                  longitude: linkedVacationRental.location.geo.longitude,
              }
            : null,
        href: await siteEntityHref({ type: 'vacation_rental', slug: linkedVacationRental.slug }),
    };
}

/**
 * Kismet's checkout drawer redirects with `vrSlug`, `reservationId` and `confirmationId`
 * (plus dates and guests, which this page does not use: the status carries the real ones).
 * `property` and `confirmationCode` are the older configured-checkout names.
 */
function readConfirmationQuery(confirmationQuery: Record<string, string | string[] | undefined>) {
    return {
        rawPropertySlug:
            firstQueryValue(confirmationQuery.property) ??
            firstQueryValue(confirmationQuery.vrSlug),
        rawReservationId: firstQueryValue(confirmationQuery.reservationId),
        rawConfirmationId:
            firstQueryValue(confirmationQuery.confirmationId) ??
            firstQueryValue(confirmationQuery.confirmationCode),
    };
}

const bookingConfirmationRoute = kismetPageRoutes.definePageRoute<BookingConfirmationPageProps>(
    async (routeKey) => {
        const confirmationQuery = JSON.parse(routeKey) as ReturnType<typeof readConfirmationQuery>;
        const reservationId = checkoutRedirectId(confirmationQuery.rawReservationId);
        const confirmationId = checkoutRedirectId(confirmationQuery.rawConfirmationId);
        return definePage({
            type: KismetPageType.CUSTOM,
            exposure: KismetPageExposure.PRIVATE,
            canonicalUrl: `${canonicalSiteOrigin()}/booking-confirmation`,
            title: 'Booking confirmation',
            data: {
                body: JSON.stringify({
                    checkoutRedirectBookingIds:
                        reservationId && confirmationId ? { reservationId, confirmationId } : null,
                    linkedPropertyCatalogDetails: await readLinkedPropertyCatalogDetails(
                        confirmationQuery.rawPropertySlug
                    ),
                    linkCarriedBookingDetails: Boolean(
                        confirmationQuery.rawPropertySlug ??
                        confirmationQuery.rawReservationId ??
                        confirmationQuery.rawConfirmationId
                    ),
                } satisfies BookingConfirmationVisit),
            },
        });
    },
    (props) =>
        props.searchParams.then((confirmationQuery) =>
            JSON.stringify(readConfirmationQuery(confirmationQuery))
        )
);

export const generateMetadata = bookingConfirmationRoute.generateMetadata;

/** Shown when Kismet does not know a booking for this link. It never says confirmed, received or paid. */
const bookingNotVerifiedView = (
    <main id="main-content" className="section shell">
        <p className="eyebrow">Booking confirmation</p>
        <h1>We could not verify this booking</h1>
        <p className="lede">
            We could not verify this booking from this link. Check your confirmation email, or
            contact us.
        </p>
        <section aria-label="Next steps">
            <p>
                <Link href="/contact">Contact us</Link> or <Link href="/">browse homes</Link>.
            </p>
        </section>
    </main>
);

/** Shown for a bare visit: no booking detail in the link at all. */
const noBookingDetailsView = (
    <main id="main-content" className="section shell">
        <p className="eyebrow">Booking confirmation</p>
        <h1>Booking confirmation</h1>
        <p className="lede">
            No booking details were included with this visit. If you just completed checkout, check
            your confirmation email or contact us to confirm your reservation.
        </p>
        <section aria-label="Missing booking details">
            <p>
                <Link href="/">Browse homes</Link> or <Link href="/contact">contact us</Link> and we
                will help you find your reservation.
            </p>
        </section>
    </main>
);

async function BookingConfirmationBody({ page }: KismetNextPageBodyProps) {
    if (page.page.type !== KismetPageType.CUSTOM) return null;
    const bookingConfirmationVisit = JSON.parse(page.page.data.body) as BookingConfirmationVisit;
    return (
        <BookingConfirmationFromStatusToken
            catalogProperty={bookingConfirmationVisit.linkedPropertyCatalogDetails}
            checkoutRedirectBookingIds={bookingConfirmationVisit.checkoutRedirectBookingIds}
            bookingNotVerifiedView={bookingNotVerifiedView}
            withoutBookingReference={
                bookingConfirmationVisit.linkCarriedBookingDetails
                    ? bookingNotVerifiedView
                    : noBookingDetailsView
            }
        />
    );
}

export default bookingConfirmationRoute.renderPage(BookingConfirmationBody);
