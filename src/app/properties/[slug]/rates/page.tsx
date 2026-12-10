/** Phase 3B RATES route: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 *
 * KIS-21298: the route renders <Kismet.Page> with its RATES definition, and
 * generateMetadata returns the definition-built set via toNextMetadata — the
 * availability window depends on the live stay query.
 */
import { notFound } from 'next/navigation';
import { definePage, KismetPageType } from '@kismet-tech/sdk';
import { toNextMetadata } from '@kismet-tech/sdk/next';
import { Kismet, type KismetPagePropsFor } from '@kismet-tech/sdk/react';
import { siteDefinition } from '@/lib/kismet/routes';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import { getCollectionAvailability, getPublishedVacationRental } from '@/lib/kismet/data';

type PropertyRatesPageProps = {
    readonly params: Promise<{ slug: string }>;
    readonly searchParams: Promise<{ checkIn?: string; checkOut?: string; guests?: string }>;
};

function upcomingDate(daysFromToday: number): string {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + daysFromToday);
    return date.toISOString().slice(0, 10);
}

export async function generateMetadata({ params }: PropertyRatesPageProps) {
    const property = await getPublishedVacationRental((await params).slug);
    if (!property) return {};
    const ratesPageDefinition = await loadRatesPageDefinition(
        property,
        upcomingDate(30),
        upcomingDate(33),
        1
    );
    return toNextMetadata(ratesPageDefinition, siteDefinition);
}

/** The RATES definition: one read drives the share card and the graph. */
async function loadRatesPageDefinition(
    property: NonNullable<Awaited<ReturnType<typeof getPublishedVacationRental>>>,
    checkIn: string,
    checkOut: string,
    guestCount: number
) {
    const collectionAvailability = await getCollectionAvailability({
        checkIn,
        checkOut,
        guests: guestCount,
    });
    const propertyAvailability = collectionAvailability.data.filter(({ id }) => id === property.id);
    return definePage({
        type: KismetPageType.RATES,
        canonicalUrl: `${canonicalSiteOrigin()}/properties/${property.slug}/rates`,
        title: `${property.name} availability`,
        description: `Availability for ${property.name} from ${checkIn} to ${checkOut}. Indicative prices are not a quote.`,
        data: {
            property,
            availability: { ...collectionAvailability, data: propertyAvailability },
        },
    });
}

export default async function PropertyRatesPage({ params, searchParams }: PropertyRatesPageProps) {
    const [{ slug }, query] = await Promise.all([params, searchParams]);
    const property = await getPublishedVacationRental(slug);
    if (!property) notFound();
    const checkIn = query.checkIn ?? upcomingDate(30);
    const checkOut = query.checkOut ?? upcomingDate(33);
    const guestCount = Math.max(1, Number(query.guests) || 1);
    const ratesPageDefinition = await loadRatesPageDefinition(
        property,
        checkIn,
        checkOut,
        guestCount
    );
    const ratesPageData = ratesPageDefinition.page.data;
    // KIS-22073: SDK RATES `availability` is optional (a page may price from its calendar).
    const propertyAvailability = ratesPageData.availability?.data ?? [];
    const pageProps = {
        site: siteDefinition,
        page: ratesPageDefinition,
    } as KismetPagePropsFor<KismetPageType.RATES>;

    return (
        <Kismet.Page {...pageProps}>
            <main id="main-content" className="section shell">
                <h1>Availability for {property.name}</h1>
                <p>
                    {checkIn} to {checkOut} · {guestCount} guests
                </p>
                <p className="truth-note">
                    Availability is synchronized data; indicative prices are not a quote.
                </p>
                <ul>
                    {propertyAvailability.map((availabilityRecord) => (
                        <li key={availabilityRecord.id}>
                            {availabilityRecord.available === null
                                ? 'Availability unknown'
                                : availabilityRecord.available
                                  ? 'Available'
                                  : 'Unavailable'}
                            {availabilityRecord.display
                                ? ` · ${availabilityRecord.display.currency} ${availabilityRecord.display.totalBeforeTaxMinor / 100} before tax`
                                : ''}
                        </li>
                    ))}
                </ul>
            </main>
        </Kismet.Page>
    );
}
