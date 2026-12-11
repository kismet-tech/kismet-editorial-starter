/**
 * The Kismet page-definition loaders for the routes that need no request
 * input beyond the route key (KIS-21298). Each loader returns the ONE
 * definition that drives BOTH generateMetadata and the page body through
 * `createKismetNextPageRoutes` (see ./routes.ts); pages whose body depends on
 * the live query string (stay queries, checkout quotes) build their
 * definition in the page file instead and render <Kismet.Page> directly.
 *
 * Canonical URLs come from canonicalSiteOrigin (NEXT_PUBLIC_SITE_URL, guarded
 * for production) — never from request headers.
 * Reference: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 */
import { definePage, KismetPageType, type KismetPageDefinition } from '@kismet-tech/sdk';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import {
    getFixtureManifest,
    getManager,
    getPublishedVacationRental,
    listArticles,
    listBookableProductGroups,
    listFixtureManifests,
    listVacationRentalReviews,
    listVacationRentals,
    getCollectionAvailability,
} from '@/lib/kismet/data';
import { starterContent } from '@/lib/starter-content';
// KIS-21577: the demo availability window rolls with the calendar — hard-coded
// literals (2026-10-10) aged past the API's "checkIn must be today or later" rule.
import { demoStayDates } from '@/lib/demo-stay-dates.mjs';

function canonicalRouteUrl(route: string): string {
    return `${canonicalSiteOrigin()}${route.startsWith('/') ? route : `/${route}`}`;
}

export async function loadHomePageDefinition(): Promise<KismetPageDefinition> {
    const [manager, vacationRentals] = await Promise.all([getManager(), listVacationRentals()]);
    return definePage({
        type: KismetPageType.HOMEPAGE,
        canonicalUrl: canonicalRouteUrl('/'),
        title: `${manager.name} vacation rentals`,
        ...(manager.description ? { description: manager.description } : {}),
        data: { featuredRentals: vacationRentals.slice(0, 6) },
    });
}

export async function loadGroupIndexPageDefinition(): Promise<KismetPageDefinition> {
    const [bookableProductGroups, manager] = await Promise.all([
        listBookableProductGroups(),
        getManager(),
    ]);
    return definePage({
        type: KismetPageType.GROUP_INDEX,
        canonicalUrl: canonicalRouteUrl('/groups'),
        title: 'Destinations and collections',
        description: `Published property collections from ${manager.name}.`,
        data: { groups: bookableProductGroups },
    });
}

export async function loadBlogIndexPageDefinition(): Promise<KismetPageDefinition> {
    const articles = await listArticles();
    return definePage({
        type: KismetPageType.BLOG_INDEX,
        canonicalUrl: canonicalRouteUrl('/blog'),
        title: 'Coast journal',
        description:
            'Published stories, practical local knowledge, and places worth leaving room for.',
        data: {
            posts: articles.map(({ slug, title, excerpt }) => ({
                slug,
                title,
                ...(excerpt ? { summary: excerpt } : {}),
            })),
        },
    });
}

export async function loadFaqPageDefinition(): Promise<KismetPageDefinition> {
    const groups = await listBookableProductGroups();
    return definePage({
        type: KismetPageType.FAQ,
        canonicalUrl: canonicalRouteUrl('/faq'),
        title: 'Frequently asked questions',
        description:
            'Answers about stays, policies, availability, and booking with this collection.',
        data: {
            questions: groups.flatMap((group) =>
                (group.content?.faqs ?? []).map((faq) => ({
                    question: faq.question,
                    answer: faq.answerHtml
                        .replace(/<[^>]*>/g, ' ')
                        .replace(/\s+/g, ' ')
                        .trim(),
                }))
            ),
        },
    });
}

export async function loadAboutPageDefinition(): Promise<KismetPageDefinition> {
    const [manager] = await Promise.all([getManager()]);
    const content = starterContent.about;
    const aboutBody = [
        content.headline,
        manager.description ?? content.introduction,
        ...content.story,
    ].join('\n\n');
    return definePage({
        type: KismetPageType.ABOUT,
        canonicalUrl: canonicalRouteUrl('/about'),
        title: content.headline,
        ...(manager.description ? { description: manager.description } : {}),
        data: { body: aboutBody },
    });
}

export async function loadOwnerLandingPageDefinition(): Promise<KismetPageDefinition> {
    const content = starterContent.propertyManagement;
    const ownerLandingBody = [
        content.headline,
        content.introduction,
        ...content.pillars.map(({ title, description }) => `${title}: ${description}`),
    ].join('\n\n');
    return definePage({
        type: KismetPageType.OWNER_LANDING,
        canonicalUrl: canonicalRouteUrl('/property-management'),
        title: content.headline,
        description: content.introduction,
        data: { body: ownerLandingBody },
    });
}

export async function loadContactPageDefinition(): Promise<KismetPageDefinition> {
    const manager = await getManager();
    const contactBody = `For questions about a stay with ${manager.name}, use the contact details provided with the published property policies or your booking correspondence.`;
    return definePage({
        type: KismetPageType.CONTACT,
        canonicalUrl: canonicalRouteUrl('/contact'),
        title: `Contact ${manager.name}`,
        description: contactBody,
        data: { body: contactBody },
    });
}

/** The fixed discovery query the route demonstrates (the semantic-search recipe). */
const discoveryQuery = 'quiet waterfront stay with room for four';

export async function loadDiscoveryPageDefinition(): Promise<KismetPageDefinition> {
    // Site metadata and llms.txt enumerate this definition too. Ranked search
    // belongs to the discovery page body, not to every metadata reader.
    const description = `Natural-language matches for "${discoveryQuery}" in Kismet's ranked order — not checked availability or quotes.`;
    return definePage({
        type: KismetPageType.CUSTOM,
        canonicalUrl: canonicalRouteUrl('/properties/discover'),
        title: 'Natural-language discovery',
        description,
        data: { body: description },
    });
}

/**
 * The dated-results route (availability-search recipe) carries FIXED demo
 * dates, so its canonical URL is the undated results page: the dated view is
 * a demonstration of /properties, not its own indexable page (KIS-21298).
 */
export async function loadAvailabilityPageDefinition(): Promise<KismetPageDefinition> {
    const rollingDemoStay = demoStayDates();
    const availabilityResults = await getCollectionAvailability({
        checkIn: rollingDemoStay.checkIn,
        checkOut: rollingDemoStay.checkOut,
        guests: 2,
    });
    return definePage({
        type: KismetPageType.CUSTOM,
        canonicalUrl: canonicalRouteUrl('/properties'),
        title: 'Dated availability search',
        description: `Availability for ${availabilityResults.meta.checkIn} to ${availabilityResults.meta.checkOut}. Indicative before-tax pricing is not a quote.`,
        data: {
            body: `Availability for ${availabilityResults.meta.checkIn} to ${availabilityResults.meta.checkOut}. Indicative before-tax pricing is not a quote.`,
        },
    });
}

export async function loadPropertyReviewsPageDefinition(
    propertySlug: string
): Promise<KismetPageDefinition | undefined> {
    const property = await getPublishedVacationRental(propertySlug);
    if (!property) return undefined;
    const reviews = await listVacationRentalReviews(propertySlug);
    return definePage({
        type: KismetPageType.REVIEWS,
        canonicalUrl: canonicalRouteUrl(`/properties/${property.slug}/reviews`),
        title: `${property.name} guest reviews`,
        description: property.shortSummary
            ? `What guests say about ${property.name}: ${property.shortSummary}`
            : `What guests say about ${property.name}.`,
        data: { property, reviews },
    });
}

/** The fixture manifest summary the About body renders (fixture-planning recipe). */
export async function loadAboutFixtureSummary() {
    const fixtureRegistry = await listFixtureManifests();
    const fixtureManifest = fixtureRegistry?.data[0]
        ? await getFixtureManifest(fixtureRegistry.data[0].id)
        : undefined;
    const fixtureOperationIds = [
        ...new Set(
            fixtureManifest?.data
                .map(({ operationId }) => operationId)
                .filter((operationId): operationId is string => Boolean(operationId)) ?? []
        ),
    ];
    return {
        fixtureManifest,
        fixtureCoverage: fixtureManifest?.data.some(({ coverage }) => coverage === 'full')
            ? ('full' as const)
            : ('partial' as const),
        fixtureOperationIds,
    };
}

/**
 * The static-route definitions the SITE definition carries (KIS-21298).
 * Entity detail pages (properties/[slug], groups/[slug], blog/[slug]) stay
 * route-local: their definitions come from the entity's own detail read, so a
 * summary-sized copy here would drift from the served share card.
 */
export async function buildKismetPageDefinitions(): Promise<KismetPageDefinition[]> {
    const staticRouteDefinitionLoaders = [
        loadHomePageDefinition,
        loadGroupIndexPageDefinition,
        loadBlogIndexPageDefinition,
        loadFaqPageDefinition,
        loadAboutPageDefinition,
        loadOwnerLandingPageDefinition,
        loadContactPageDefinition,
        loadDiscoveryPageDefinition,
        loadAvailabilityPageDefinition,
    ];
    return Promise.all(
        staticRouteDefinitionLoaders.map((loadPageDefinition) => loadPageDefinition())
    );
}
