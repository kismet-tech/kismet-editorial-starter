/** Phase 1E checkout boundary: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 *
 * KIS-21298: exposure private — checkout renders for the guest's handoff but
 * stays out of indexes (robots noindex) and never ships a share card. One
 * definePageRoute pair drives both surfaces; the canonical stay intent rides
 * in the route key (the query string), so the loader and the body see exactly
 * the handoff the checkout link carried.
 */
import Link from '@/components/site-link';
import { definePage, KismetPageExposure, KismetPageType } from '@kismet-tech/sdk';
import {
    createConfiguredCheckoutFixtureAuthority,
    requestConfiguredCheckoutQuote,
} from '@kismet-tech/sdk/contracts';
import { Kismet } from '@kismet-tech/sdk/react';
import type { KismetNextPageBodyProps } from '@kismet-tech/sdk/next/server';
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import { getVacationRental } from '@/lib/kismet/data';
import { kismetCheckoutAuthorityMode } from '@/lib/kismet/config';
import { siteEntityHref } from '@/lib/kismet/links';

type CheckoutPageProps = {
    readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type CheckoutIntent = {
    readonly property: string;
    readonly checkIn: string;
    readonly checkOut: string;
    readonly guests: number;
    readonly quoteRevision?: string;
};

function firstQueryValue(queryValue: string | string[] | undefined) {
    return Array.isArray(queryValue) ? queryValue[0] : queryValue;
}

function readCheckoutQuery(
    checkoutQuery: Record<string, string | string[] | undefined>
): CheckoutIntent {
    const requestedQuoteRevision = firstQueryValue(checkoutQuery.quoteRevision);
    return {
        property: firstQueryValue(checkoutQuery.property) ?? '',
        checkIn: firstQueryValue(checkoutQuery.checkIn) ?? '',
        checkOut: firstQueryValue(checkoutQuery.checkOut) ?? '',
        guests: Number(firstQueryValue(checkoutQuery.guests)),
        ...(requestedQuoteRevision ? { quoteRevision: requestedQuoteRevision } : {}),
    };
}

/** The stay intent the handoff carried; the route key serializes it verbatim. */
const checkoutRoute = kismetPageRoutes.definePageRoute<CheckoutPageProps>(
    async (routeKey) => {
        const checkoutIntent = JSON.parse(routeKey) as CheckoutIntent;
        return definePage({
            type: KismetPageType.CUSTOM,
            exposure: KismetPageExposure.PRIVATE,
            canonicalUrl: `${canonicalSiteOrigin()}/checkout`,
            title: 'Review stay details',
            data: { body: JSON.stringify(checkoutIntent) },
        });
    },
    (props) =>
        props.searchParams.then((checkoutQuery) => JSON.stringify(readCheckoutQuery(checkoutQuery)))
);

export const generateMetadata = checkoutRoute.generateMetadata;

async function CheckoutBody({ page }: KismetNextPageBodyProps) {
    if (page.page.type !== KismetPageType.CUSTOM) return null;
    const checkoutIntent = JSON.parse(page.page.data.body) as CheckoutIntent;
    const selectedVacationRental = checkoutIntent.property
        ? await getVacationRental(checkoutIntent.property)
        : undefined;
    // KIS-18819: "return to property" uses the property's declared page.
    const selectedVacationRentalHref = selectedVacationRental
        ? await siteEntityHref({ type: 'vacation_rental', slug: selectedVacationRental.slug })
        : null;
    const checkoutMode = kismetCheckoutAuthorityMode();
    const configuredCheckoutFixtureAuthority =
        createConfiguredCheckoutFixtureAuthority(checkoutMode);
    // KIS-21517: quoteRevision is a display rule, not part of the quote intent —
    // the SDK intent schema is strict and rejects it as an unrecognized key
    // before the authority is asked (mirrors the SDK starter's checkout/quote.ts).
    const { quoteRevision: requestedQuoteRevision, ...checkoutQuoteIntent } = checkoutIntent;
    const baseQuote = await requestConfiguredCheckoutQuote(
        checkoutQuoteIntent,
        configuredCheckoutFixtureAuthority
    );
    const checkoutQuote =
        requestedQuoteRevision === 'changed-price' && baseQuote.status === 'available'
            ? { ...baseQuote, amountMinor: baseQuote.amountMinor + 1000 }
            : baseQuote;
    const pageTitle = selectedVacationRental
        ? `Review ${selectedVacationRental.name} stay details`
        : 'Review stay details';
    return (
        <main id="main-content" className="section shell">
            <p className="eyebrow">Checkout handoff</p>
            <h1>{pageTitle}</h1>
            {!checkoutQuote || checkoutQuote.status === 'invalid_intent' ? (
                <p role="alert" data-kismet-availability="unavailable">
                    Invalid stay request. Check the property, dates, and guest count.
                </p>
            ) : checkoutQuote.status === 'unavailable' ? (
                <p role="status" data-kismet-availability="unavailable">
                    This stay is not available for the selected dates. Choose different dates to try
                    again.
                </p>
            ) : checkoutQuote.status === 'authority_unavailable' ? (
                <p role="status" data-kismet-availability="unknown">
                    The host’s current availability and price could not be confirmed.
                </p>
            ) : (
                <section
                    data-kismet-quote-source="authoritative"
                    data-kismet-quote-amount-minor={checkoutQuote.amountMinor}
                    data-kismet-quote-currency={checkoutQuote.currency}
                    data-kismet-availability="available"
                >
                    {selectedVacationRental ? (
                        <Kismet.Field
                            entity={selectedVacationRental}
                            field="name"
                            implementation="fixtures-starter/checkout-property"
                            render={(propertyName) => <p>{propertyName}</p>}
                        />
                    ) : (
                        <p>{checkoutIntent.property}</p>
                    )}
                    <p>
                        Host-provided re-quote:{' '}
                        {(checkoutQuote.amountMinor / 100).toLocaleString('en-US', {
                            style: 'currency',
                            currency: checkoutQuote.currency,
                        })}
                    </p>
                    <p>
                        Availability and pricing are indicative until the host completes its booking
                        flow.
                    </p>
                </section>
            )}
            {selectedVacationRentalHref ? (
                <Link href={selectedVacationRentalHref}>Return to property details</Link>
            ) : (
                <Link href="/properties">Browse properties</Link>
            )}
        </main>
    );
}

export default checkoutRoute.renderPage(CheckoutBody);
