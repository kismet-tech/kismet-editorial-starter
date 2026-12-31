import { ResultsNavigation } from '@/components/results-navigation';
import { pageOfResults } from '@/lib/results-page-window';
import { isDestination } from '@/lib/kismet/catalog-line';
/** Phase 3B route fixture: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 *
 * Canonical stay URL adoption (Linear KIS-17819; contract: KIS-17817
 * stay-query): the results page reads its stay state ONLY through the SDK's
 * `parseStayQuery` — dates, guests, group and pets arrive under the canonical
 * `StayUrlParam` keys, results are ordered by the ONE canonical sort
 * vocabulary, and every property hand-off link carries the stay query so the
 * guest's selection survives the move to a property page.
 *
 * Server-side query canonicalization (Linear KIS-17939): a native form
 * submission that wins the hydration race lands on /properties with the
 * SearchPanel's empty `group=`/`pets=` still in the query; the page
 * redirects such non-canonical queries to the canonical URL before any data
 * fetch, so the stay-search roundtrip holds without JavaScript.
 *
 * KIS-21298: the route renders <Kismet.Page> with its COLLECTION definition
 * (the stay query orders the definition's rentals), and generateMetadata
 * returns the definition-built set via toNextMetadata — the SDK share-card
 * form for pages whose body depends on the live query string.
 */
import { redirect } from 'next/navigation';
import { definePage, KismetPageType } from '@kismet-tech/sdk';
import { toNextMetadata } from '@kismet-tech/sdk/next';
import { Kismet, type KismetPagePropsFor } from '@kismet-tech/sdk/react';
import { ProvenancePropertyResults } from '@/components/fixtures/provenance-elements';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { SearchPanel } from '@/components/search-panel';
import { starterTheme } from '@/themes/active';
import { siteDefinition } from '@/lib/kismet/routes';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import {
    getCollectionAvailability,
    getManager,
    listBookableProductGroups,
    listVacationRentals,
    readCatalogResults,
} from '@/lib/kismet/data';
import {
    availableOrUnknownRentals,
    canonicalStayQueryRedirectFromPage,
    orderedVacationRentalsFromStayResults,
    stayQueryFromPage,
    vacationRentalListOptionsFromStayQuery,
    type PageSearchParameters,
} from '@/lib/stay-query';

type PropertiesPageProps = {
    readonly searchParams: Promise<PageSearchParameters>;
};

export async function generateMetadata() {
    const collectionPageDefinition = await loadCollectionPageDefinition();
    return toNextMetadata(collectionPageDefinition, siteDefinition);
}

async function loadCollectionPageDefinition(loaded?: {
    manager: Awaited<ReturnType<typeof getManager>>;
    vacationRentals: Awaited<ReturnType<typeof listVacationRentals>>;
}) {
    const [manager, vacationRentals] = loaded
        ? [loaded.manager, loaded.vacationRentals] as const
        : await Promise.all([getManager(), listVacationRentals({ limit: 24 })]);
    return definePage({
        type: KismetPageType.COLLECTION,
        canonicalUrl: `${canonicalSiteOrigin()}/properties`,
        title: 'Properties',
        description: `Published vacation rentals from ${manager.name}.`,
        data: { rentals: vacationRentals },
    });
}

export default async function PropertiesPage({ searchParams }: PropertiesPageProps) {
    const query = await searchParams;
    const requestedSearchParameters = { ...query };
    delete requestedSearchParameters.resultsPage;
    delete requestedSearchParameters.resultsCursor;
    // Canonicalize BEFORE any data fetch (KIS-17939): a non-canonical raw
    // query must not spend server reads, and the redirect target is by
    // construction canonical, so the redirected request renders.
    const stayQueryRedirectTarget = canonicalStayQueryRedirectFromPage(requestedSearchParameters);
    if (stayQueryRedirectTarget !== null) redirect(stayQueryRedirectTarget);
    // The ONE stay-query parser: canonical keys in, defaults applied, garbage
    // dropped silently (KIS-17817 rules).
    const stayQuery = stayQueryFromPage(requestedSearchParameters);
    const [manager, bookableProductGroups, catalog, datedAvailability] = await Promise.all([
        getManager(),
        listBookableProductGroups(),
        // The list call carries the requested SortKey (KIS-17774): the data
        // client orders the whole set server-side, not just the loaded page.
        readCatalogResults(
            vacationRentalListOptionsFromStayQuery(stayQuery), query,
            // The editorial theme shows an exact count. Sort and map need the full scope too.
            Boolean(starterTheme || (stayQuery.checkIn && stayQuery.checkOut) || stayQuery.layout === 'map')
        ),
        // A dated stay re-reads availability for the canonical dates server-side
        // (the browser cannot see the server's data client), so the results page
        // reflects the guest's dates without turning pricing into a quote.
        stayQuery.checkIn && stayQuery.checkOut
            ? getCollectionAvailability({
                  checkIn: stayQuery.checkIn,
                  checkOut: stayQuery.checkOut,
                  guests: stayQuery.guests,
                  ...(stayQuery.group ? { group: stayQuery.group } : {}),
              })
            : Promise.resolve(undefined),
    ]);
    // Undated sets keep the server's order; dated sets order through the SDK's
    // sortVacationRentals with unavailable rentals last (KIS-17770 contract).
    const orderedVacationRentals = orderedVacationRentalsFromStayResults(
        catalog.data,
        datedAvailability,
        stayQuery.sort
    );
    const eligible = starterTheme
        ? availableOrUnknownRentals(orderedVacationRentals, datedAvailability)
        : orderedVacationRentals;
    const page = pageOfResults(eligible, [], query);
    const visibleRentals = page.matches.map(home => ({
        ...home,
        media: { hero: home.media.hero, cardImages: home.media.cardImages?.slice(0, 5) },
    }));
    const availabilityCounts = datedAvailability
        ? datedAvailability.data.reduce(
              (counts, availabilityResult) => {
                  if (availabilityResult.available === true) counts.available += 1;
                  else if (availabilityResult.available === false) counts.unavailable += 1;
                  else counts.unknown += 1;
                  return counts;
              },
              { available: 0, unavailable: 0, unknown: 0 }
          )
        : undefined;
    const staySummary = datedAvailability
        ? `${datedAvailability.meta.checkIn} to ${datedAvailability.meta.checkOut} · ${stayQuery.guests} guest${stayQuery.guests === 1 ? '' : 's'}${stayQuery.pets ? ' · pet-friendly' : ''}`
        : undefined;
    const collectionPageDefinition = await loadCollectionPageDefinition({ manager, vacationRentals: visibleRentals });
    // The served definition carries the stay-ordered rentals (the metadata
    // path fetches the unordered set; per-query ordering is presentation).
    const stayOrderedCollectionDefinition = {
        ...collectionPageDefinition,
        page: { ...collectionPageDefinition.page, data: { rentals: visibleRentals } },
    };
    const pageProps = {
        site: siteDefinition,
        page: stayOrderedCollectionDefinition,
    } as KismetPagePropsFor<KismetPageType.COLLECTION>;

    const summary = (
        <RecipeExample recipeId="availability-search" className="stay-summary-recipe">
            {staySummary && availabilityCounts ? (
                <p className="truth-note" data-kismet-stay-summary={staySummary}>
                    Your stay: {staySummary}. {availabilityCounts.available} available ·{' '}
                    {availabilityCounts.unavailable} unavailable · {availabilityCounts.unknown}{' '}
                    availability unknown. Values are indicative, not a quote.
                </p>
            ) : starterTheme ? null : (
                <p className="truth-note">
                    Pick dates to see which homes are available, unavailable, or of unknown
                    availability — indicative pricing only, never a quote.
                </p>
            )}
        </RecipeExample>
    );
    const results = (
        <div id="rental-results">
            <RecipeExample recipeId="catalog-list" subject={manager} subjects={visibleRentals}>
                <ProvenancePropertyResults
                    products={visibleRentals}
                    collectionSlug={manager.slug}
                    filterToolbar={Boolean(starterTheme)}
                    serverDriven
                    mapComponent={starterTheme?.ResultsMap}
                    stayUrlSearchParams={requestedSearchParameters}
                    className="kismet-property-results"
                    availability={datedAvailability && { ...datedAvailability, data: page.prices(datedAvailability.data) }}
                    showActionBar={starterTheme ? false : undefined}
                    showSavedStays={starterTheme ? false : undefined}
                    imageAspectRatio={starterTheme ? '4 / 3' : undefined}
                    emptyState={<p>No published stays match those filters.</p>}
                />
            </RecipeExample>
            <ResultsNavigation nav={page.nav} links={{ first: catalog.first, next: catalog.next }} />
        </div>
    );

    if (starterTheme) {
        return (
            <Kismet.Page {...pageProps}>
                <starterTheme.Results
                    count={eligible.length}
                    search={<starterTheme.Search groups={bookableProductGroups.filter((group) => isDestination(group) || group.slug === stayQuery.group)} />}
                    detail={summary}
                >
                    {results}
                </starterTheme.Results>
            </Kismet.Page>
        );
    }

    return (
        <Kismet.Page {...pageProps}>
            <main id="main-content" className="results-page">
                <header className="results-page-header">
                    <p className="eyebrow">{manager.name}</p>
                    <h1>Find a coastal stay</h1>
                    <p className="lede">
                        Compare published homes with Kismet’s filters, sorting, map, and quick-view
                        tools.
                    </p>
                </header>
                {/* SearchPanel carries its own stay-search-form recipe boundary. */}
                <SearchPanel groups={bookableProductGroups.filter(isDestination)} />
                {/* The results page owns the dated-availability read: the recipe
            boundary is declared on every render, the readout follows the
            canonical stay query's dates. */}
                {summary}
                {results}
            </main>
        </Kismet.Page>
    );
}
