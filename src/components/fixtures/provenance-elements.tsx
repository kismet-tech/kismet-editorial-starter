/**
 * Compatibility wrappers for the certified Kismet fixtures pack.
 * Fixtures owns interaction state, card provenance, and canonical stay URLs.
 * The host owns SDK reads through the same-origin quick-view route and Next
 * navigation for server-driven filter/sort updates.
 */
'use client';
import { ManagedLocationMap } from '../../../vendor/kismet-map/managed-map';
import mapStyles from '@/themes/editorial/location-map.module.css';


// The certified cards inside ProvenancePropertyResults / ProvenanceGroupDetail declare
// property-card@1 themselves (KIS-18719); this marker maps their id to this file.
// implementation="@kismet-tech/fixtures/VacationRentalCard"

import { supportsCalendarWindows } from '@/lib/fixture-capabilities';
import {
    BookableProductDetail,
    BookableProductGroupPage,
    BookableProductResults,
    PublishedArticleDetail,
    StayUrlSearchParamsProvider,
    type StaySearchParamsInput,
} from '@kismet-tech/fixtures';
import type { ComponentProps, ReactNode } from 'react';
import { useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
    loadBookingRailCalendar,
    loadBookingRailStayPrice,
    loadBookingRailStayTotal,
} from './booking-rail-loaders';
import { configuredCheckoutHref } from '@/lib/checkout-handoff.mjs';
import { useInlineCheckoutEnabled } from '@/components/checkout-drawer-runtime';
import { EditorialResultsMap as DefaultResultsMap } from '@/themes/editorial/results-map';
import { KISMET_BASEMAP_URL } from '@/lib/kismet/basemap';
import { createPropertyShareMetadata } from '@kismet-tech/sdk/contracts';

// The request's search params make the first paint match the canonical URL (?layout=map, kismet-elements #934).
type StayUrlSearchParamsProps = { readonly stayUrlSearchParams?: StaySearchParamsInput };

function WithStayUrlSearchParams({
    stayUrlSearchParams,
    children,
}: StayUrlSearchParamsProps & { readonly children: ReactNode }) {
    return stayUrlSearchParams ? (
        <StayUrlSearchParamsProvider searchParams={stayUrlSearchParams}>
            {children}
        </StayUrlSearchParamsProvider>
    ) : (
        children
    );
}

type PublicCalendar = Awaited<ReturnType<typeof loadBookingRailCalendar>>;
function windowSource(slug: string, start: string, seed?: PublicCalendar) {
    return {
        start,
        seed,
        load: async (
            range: { start: string; end: string },
            signal: AbortSignal
        ): Promise<PublicCalendar> => {
            const query = new URLSearchParams({ start: range.start, window: '90' });
            const response = await fetch(
                '/api/vr/' + encodeURIComponent(slug) + '/calendar?' + query,
                { signal }
            );
            if (!response.ok) throw new Error('The booking calendar is unavailable.');
            return response.json();
        },
    };
}

const loadResultsSheetData: NonNullable<
    ComponentProps<typeof BookableProductResults>['loadSheetData']
> = async (slug, { signal, ...stay }) => {
    const query = new URLSearchParams();
    if (stay.checkIn) query.set('checkIn', stay.checkIn);
    if (stay.checkOut) query.set('checkOut', stay.checkOut);
    if (stay.guests) query.set('guests', String(stay.guests));
    const windowed = supportsCalendarWindows;
    if (windowed) query.set('window', '90');
    const response = await fetch(`/api/results/${encodeURIComponent(slug)}?${query}`, { signal });
    if (!response.ok) throw new Error('Property details and calendar are unavailable.');
    const data = await response.json();
    return windowed
        ? { ...data, calendarWindows: windowSource(slug, data.window.start, data.calendar) }
        : data;
};

export function ProvenancePropertyResults({
    stayUrlSearchParams,
    ...props
}: ComponentProps<typeof BookableProductResults> & StayUrlSearchParamsProps) {
    const onReserve = useConfiguredCheckoutHandoff();
    const router = useRouter();
    const pathname = usePathname();
    const serverDriven = props.serverDriven ?? pathname === '/properties';
    // KIS-20856: island edits must refresh dated server results, not only their URL.
    const refreshResults = useCallback(
        (search: string) => {
            const params = new URLSearchParams(search);
            params.delete('resultsCursor');
            params.delete('resultsPage');
            router.replace(pathname + (params.size ? '?' + params : ''), { scroll: false });
        },
        [router, pathname]
    );
    // The quick-view sheet reads this site's /api/results/[slug], never kismet.travel (KIS-18814).
    return (
        <WithStayUrlSearchParams stayUrlSearchParams={stayUrlSearchParams}>
            <BookableProductResults
                loadSheetData={loadResultsSheetData}
                onReserve={onReserve}
                serverDriven={serverDriven}
                onResultsQueryChange={serverDriven ? refreshResults : undefined}
                {...props}
                mapComponent={props.mapComponent ?? DefaultResultsMap}
            />
        </WithStayUrlSearchParams>
    );
}

/**
 * Reserve's behaviour. With live data, undefined: Fixtures keeps its hosted inline
 * checkout, so Reserve opens Kismet's checkout drawer over the page (no navigation).
 * With sample data, the configured-checkout handoff to this site's /checkout.
 */
function useConfiguredCheckoutHandoff() {
    const router = useRouter();
    const inlineCheckoutEnabled = useInlineCheckoutEnabled();
    const navigateToConfiguredCheckout = useCallback<
        NonNullable<ComponentProps<typeof BookableProductDetail>['onReserve']>
    >(
        (selection) => router.push(configuredCheckoutHref(window.location.origin, selection)),
        [router]
    );
    return inlineCheckoutEnabled ? undefined : navigateToConfiguredCheckout;
}

type ProvenancePropertyDetailProps = Omit<
    ComponentProps<typeof BookableProductDetail>,
    'loadCalendar' | 'loadStayPrice' | 'loadStayTotal' | 'onReserve' | 'onShare'
> & { calendarStart?: string; calendarSeed?: PublicCalendar };

/**
 * Share sits beside Save in the detail's own listing row (Fixtures ListingMeta):
 * the device share sheet with the SDK's canonical property-sharing metadata,
 * or a copied link where the browser has no share sheet.
 */
const shareProperty: NonNullable<ComponentProps<typeof BookableProductDetail>['onShare']> = (
    product
) => {
    const shareMetadata = createPropertyShareMetadata({
        origin: window.location.origin,
        propertySlug: product.slug,
        propertyName: product.name,
        description: product.description.short ?? undefined,
        imageUrl: product.media.hero?.url,
    });
    if (typeof navigator.share === 'function') {
        void navigator
            .share({
                title: shareMetadata.title,
                text: shareMetadata.description,
                url: shareMetadata.url,
            })
            .catch(() => undefined);
        return;
    }
    void navigator.clipboard?.writeText(shareMetadata.url).catch(() => undefined);
};

export function ProvenancePropertyDetail({
    calendarStart,
    calendarSeed,
    ...props
}: ProvenancePropertyDetailProps) {
    const onReserve = useConfiguredCheckoutHandoff();
    // KIS-18814: the booking rail reads this site's own data routes (kismet-elements #944).
    // KIS-23493: the Location map draws Kismet's tiles, not Google's.
    const detail = (
        <BookableProductDetail
            basemapUrl={KISMET_BASEMAP_URL}
            {...props}
            {...(supportsCalendarWindows && calendarStart
                ? { calendarWindows: windowSource(props.product.slug, calendarStart, calendarSeed) }
                : {})}
            loadCalendar={loadBookingRailCalendar}
            loadStayPrice={loadBookingRailStayPrice}
            loadStayTotal={loadBookingRailStayTotal}
            loadSheetData={loadResultsSheetData}
            onReserve={onReserve}
            onShare={shareProperty}
        />
    );
    // The pinned detail fixture owns its Location block and has no render-map
    // slot. Preserve the entire product and the native section until ready.
    if (!props.product.location?.geo) return detail;
    return (
        <div className={mapStyles.detail}>
            {detail}
            <section className={mapStyles.explorer} aria-label="Explore location">
                <header className={mapStyles.heading}>
                    <div>
                        <h2>Location</h2>
                        <p>{[props.product.location.locality, props.product.location.region].filter(Boolean).join(', ')}</p>
                    </div>
                </header>
                <ManagedLocationMap product={props.product} testOrigin={process.env.NEXT_PUBLIC_KISMET_MAP_TEST_ORIGIN}>
                    {null}
                </ManagedLocationMap>
            </section>
        </div>
    );
}

export function ProvenanceGroupDetail({
    stayUrlSearchParams,
    resultsProps,
    ...props
}: ComponentProps<typeof BookableProductGroupPage> & StayUrlSearchParamsProps) {
    const onReserve = useConfiguredCheckoutHandoff();
    const router = useRouter();
    const pathname = usePathname();
    const refreshResults = useCallback(
        (search: string) => router.replace(`${pathname}${search}`, { scroll: false }),
        [router, pathname]
    );
    return (
        <WithStayUrlSearchParams stayUrlSearchParams={stayUrlSearchParams}>
            <BookableProductGroupPage
                {...props}
                resultsProps={{
                    ...resultsProps,
                    mapComponent: resultsProps?.mapComponent ?? DefaultResultsMap,
                    serverDriven: resultsProps?.serverDriven ?? true,
                    onResultsQueryChange: refreshResults,
                    loadSheetData: loadResultsSheetData,
                    onReserve,
                }}
            />
        </WithStayUrlSearchParams>
    );
}

export function ProvenanceBlogDetail(props: ComponentProps<typeof PublishedArticleDetail>) {
    return <PublishedArticleDetail {...props} />;
}
