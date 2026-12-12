import { ReaderCalendar } from "@/components/reader-calendar";
// Phase 3B PROPERTY fixture: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
// Reference: Kismet-SDK/docs/evaluation/decisions.md (D27).
//
// KIS-21298: the hand-mapped createPropertyShareMetadata block is gone —
// generateMetadata returns the definition-built set (toNextMetadata), whose
// PROPERTY share card defaults to the property's raw hero URL. The route
// renders <Kismet.Page> directly because the body reads the live stay query.
import { supportsCalendarWindows } from '@/lib/fixture-capabilities';
import { notFound } from 'next/navigation';
import { definePage, KismetPageType } from '@kismet-tech/sdk';
import { toNextMetadata } from '@kismet-tech/sdk/next';
import { buildConfiguredCheckoutUrl } from '@kismet-tech/sdk/contracts';
import { Kismet, type KismetPagePropsFor } from '@kismet-tech/sdk/react';
import { GraphLinks, graphLinks } from '@kismet-tech/sdk/schema';
import { ProvenancePropertyDetail } from '@/components/fixtures/provenance-elements';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { starterTheme } from '@/themes/active';
import { siteDefinition } from '@/lib/kismet/routes';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
// KIS-21577: the demo checkout stay rolls with the calendar, so its check-in is always in the future.
import { demoStayDates } from '@/lib/demo-stay-dates.mjs';
import {
    getPublishedVacationRental,
    getVacationRentalCalendar,
    listVacationRentalPolicies,
    listVacationRentalReviews,
    getManager,
} from '@/lib/kismet/data';

import { firstCalendarWindow } from '@/lib/kismet/public-catalog-reads';
import { stayQueryFromPage } from '@/lib/stay-query';

type Props = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props) {
    const { slug } = await params;
    const property = await getPublishedVacationRental(slug);
    if (!property) return {};
    const propertyPageDefinition = await loadPropertyPageDefinition(property);
    return toNextMetadata(propertyPageDefinition, siteDefinition);
}

/** The PROPERTY definition: one read drives the share card and the graph. */
async function loadPropertyPageDefinition(
    property: NonNullable<Awaited<ReturnType<typeof getPublishedVacationRental>>>
) {
    return definePage({
        type: KismetPageType.PROPERTY,
        canonicalUrl: `${canonicalSiteOrigin()}/properties/${property.slug}`,
        title: property.name,
        description: property.shortSummary || property.tagline || [property.name, property.location?.locality].filter(Boolean).join(' in '),
        data: property,
    });
}

export default async function PropertyDetailPage({ params, searchParams }: Props) {
    const slug = (await params).slug;
    // Look the home up first: an unknown slug is a 404, not a 500 from its sub-resources. Kismet-ubo8ij.14
    const property = await getPublishedVacationRental(slug);
    if (!property) notFound();
    // KIS-23126: the current Fixtures PropertyDetail renders guest reviews only from its
    // `reviews` prop (it no longer falls back to the property read), so pass them in.
    // Reviews are supporting content: a failed read hides that section, not the page.
    const { checkIn } = stayQueryFromPage(await searchParams);
    const range = firstCalendarWindow(checkIn ? new Date(checkIn + 'T00:00:00Z') : undefined);
    const [policies, manager, propertyReviewsPage, seed] = await Promise.all([
        listVacationRentalPolicies(slug),
        getManager(),
        listVacationRentalReviews(slug).catch(() => undefined),
        supportsCalendarWindows
            ? getVacationRentalCalendar(slug, range.start, range.end)
            : undefined,
    ]);
    // Elements trust card (kismet-elements #948): only fields the Developer API serves; the card omits the rest.
    const managerTrustCard = {
        name: manager.name,
        slug: manager.slug,
        logoUrl: manager.brand.logoUrl ?? null,
        website: manager.links.website ?? null,
        description: manager.description ?? null,
        propertyCount: manager.propertyCount,
    };
    // The configured-checkout handoff (content/booking-cta): guests book through the rail's
    // Reserve; this link sits in the visually hidden machine links for agents and crawlers.
    const rollingDemoStay = demoStayDates();
    const configuredCheckoutSelection = {
        id: `checkout-${property.slug}`,
        type: 'configuredCheckout',
        property: property.slug,
        checkIn: rollingDemoStay.checkIn,
        checkOut: rollingDemoStay.checkOut,
        guests: 4,
    } as const;
    const checkoutDestination = buildConfiguredCheckoutUrl({
        origin: canonicalSiteOrigin(),
        ...configuredCheckoutSelection,
    });
    const propertyPageDefinition = await loadPropertyPageDefinition(property);
    const pageProps = {
        site: siteDefinition,
        page: propertyPageDefinition,
    } as KismetPagePropsFor<KismetPageType.PROPERTY>;

    const detail = (
        <>
            <div className="machine-links">
                {!graphLinks(property).some(link => link.rel === 'hasReviews') && (
                    <a rel="hasReviews" data-kismet-rel="hasReviews" href={`/properties/${property.slug}/reviews`}>Guest reviews</a>
                )}
                <GraphLinks
                    entity={property}
                    label="Property resources"
                    hrefFor={(link) => (link.rel === 'hasReviews' ? `/properties/${property.slug}/reviews` : '/properties')}
                />
                <RecipeExample
                    recipeId="configured-checkout"
                    subject={configuredCheckoutSelection}
                    showLabel={false}
                >
                    <a href={checkoutDestination}>Book {property.name}</a>
                </RecipeExample>
            </div>
            {/* The Fixture renders the reviews and policy links and marks each item itself
                    (property-review-list and policy-list contracts, item IDs
                    "<recipe>:<rental id>:<contract>"). The page only declares the two recipes
                    around it, credited to the Fixture parts, so the SDK runner ties the reviews and
                    policies reads to what the guest sees. RecipeExample would add a second contract
                    item with the same ID. The sections that declared these were removed in 300e921.
                    They wrap the rental-detail block so the negative-controls anchor still matches. */}
            <Kismet.Recipe
                recipe="rental-reviews"
                itemId={`rental-reviews:${property.id}`}
                implementation="@kismet-tech/fixtures/PropertyReviewList"
                subject={property}
            >
                <Kismet.Recipe
                    recipe="property-policies"
                    itemId={`property-policies:${property.id}`}
                    implementation="@kismet-tech/fixtures/PolicyLinks"
                    subject={property}
                >
                    <RecipeExample recipeId="rental-detail" subject={property}>
                        <ProvenancePropertyDetail
                            product={property}
                            calendarStart={range.start}
                            calendarSeed={seed}
                            reviews={propertyReviewsPage}
                            policies={policies.data}
                            manager={managerTrustCard}
                            className="kismet-property-detail"
                        />
                    </RecipeExample>
                </Kismet.Recipe>
            </Kismet.Recipe>
        </>
    );

    return (
        <Kismet.Page {...pageProps}>
            {starterTheme ? (
                <starterTheme.Property
                    hasPhoto={Boolean(property.media.hero?.url || property.media.gallery?.length)}
                    photoPreviews={
                        property.media.gallery
                            ?.filter(({ url }) => url !== property.media.hero?.url)
                            .slice(0, 2)
                            .map(({ url }) => url) ?? []
                    }
                    capacity={property.capacity}
                >
                    {detail}
                </starterTheme.Property>
            ) : (
                <main id="main-content" className="shell detail-shell">
                    {detail}
                </main>
            )}
            <ReaderCalendar slug={property.slug} ratesHref={`/properties/${encodeURIComponent(property.slug)}/rates.md`} />
        </Kismet.Page>
    );
}
