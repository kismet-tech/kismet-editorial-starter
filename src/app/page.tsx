import { isDestination } from '@/lib/kismet/catalog-line';
/**
 * Phase 3B homepage: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 *
 * KIS-21298: one HOMEPAGE page definition (loadHomePageDefinition) drives BOTH
 * generateMetadata (title, canonical, share card) and the <Kismet.Page> body,
 * so the canonical JSON-LD graph ships from the same definition.
 */
import Link from '@/components/site-link';
import { KismetPageType } from '@kismet-tech/sdk';
import { Kismet, type KismetPagePropsFor } from '@kismet-tech/sdk/react';
import { resolveEntityHref } from '@kismet-tech/sdk/links';
import { toNextMetadata } from '@kismet-tech/sdk/next';
import { getSiteLinkContext } from '@/lib/kismet/links';
import { starterTheme } from '@/themes/active';
import {
    availableOrUnknownRentals,
    orderedVacationRentalsFromStayResults,
    stayQueryFromPage,
    vacationRentalListOptionsFromStayQuery,
    type PageSearchParameters,
} from '@/lib/stay-query';
import { siteDefinition } from '@/lib/kismet/routes';
import { loadHomePageDefinition } from '@/lib/kismet/page-definitions';
import { ProvenancePropertyResults } from '@/components/fixtures/provenance-elements';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { SearchPanel } from '@/components/search-panel';
import {
    getCollectionAvailability,
    getManager,
    listBookableProductGroups,
    listVacationRentals,
} from '@/lib/kismet/data';

export async function generateMetadata() {
    return toNextMetadata(await loadHomePageDefinition(), siteDefinition);
}

async function HomeBody() {
    const [manager, vacationRentals, bookableProductGroups] = await Promise.all([
        getManager(),
        listVacationRentals(),
        listBookableProductGroups(),
    ]);
    const featuredRentals = vacationRentals.slice(0, 6);

    return (
        <main id="main-content" className="results-page">
            <header className="results-page-header">
                <p className="eyebrow">{manager.name}</p>
                <h1>Find your next coastal stay</h1>
                <p className="lede">
                    Browse published vacation rentals with Kismet’s complete search, filters, map,
                    and quick-view experience.
                </p>
                <nav aria-label="Explore the collection">
                    <Link href="/groups">Browse collections</Link> ·{' '}
                    <Link href="/blog">Read the coast journal</Link>
                </nav>
            </header>
            {/* The homepage search leads to the /properties/ results route (content/search-linkage). */}
            <SearchPanel groups={bookableProductGroups.filter(isDestination)} />
            <RecipeExample recipeId="catalog-list" subject={manager} subjects={featuredRentals}>
                <ProvenancePropertyResults
                    products={featuredRentals}
                    className="kismet-home-results"
                />
            </RecipeExample>
        </main>
    );
}

export default async function HomePage({
    searchParams,
}: {
    readonly searchParams: Promise<PageSearchParameters>;
}) {
    if (!starterTheme) {
        const page = await loadHomePageDefinition();
        const pageProps = {
            site: siteDefinition,
            page,
        } as KismetPagePropsFor<KismetPageType.HOMEPAGE>;
        return (
            <Kismet.Page {...pageProps}>
                <HomeBody />
            </Kismet.Page>
        );
    }

    const requestedSearch = await searchParams;
    const stay = stayQueryFromPage(requestedSearch);
    const [manager, rentals, groups, links, availability, page] = await Promise.all([
        getManager(),
        listVacationRentals(vacationRentalListOptionsFromStayQuery(stay)),
        listBookableProductGroups(),
        getSiteLinkContext(),
        stay.checkIn && stay.checkOut
            ? getCollectionAvailability({
                  checkIn: stay.checkIn,
                  checkOut: stay.checkOut,
                  guests: stay.guests,
                  ...(stay.group ? { group: stay.group } : {}),
              })
            : undefined,
        loadHomePageDefinition(),
    ]);
    const featuredRentals = availableOrUnknownRentals(
        orderedVacationRentalsFromStayResults(rentals, availability, stay.sort),
        availability
    );
    const destinations = groups.filter(isDestination).map(({ name, slug, media, classification }) => ({
        name,
        href:
            resolveEntityHref({ entity: { type: 'bookable_product_group', slug } }, { links }) ??
            '/groups',
        region: classification.marketingRegion,
        image: media?.hero?.url ? { src: media.hero.url, alt: media.hero.alt ?? '' } : undefined,
    }));
    const pageProps = {
        site: siteDefinition,
        page: {
            ...page,
            page: { ...page.page, type: KismetPageType.HOMEPAGE, data: { featuredRentals } },
        },
    } as KismetPagePropsFor<KismetPageType.HOMEPAGE>;

    return (
        <Kismet.Page {...pageProps}>
            <starterTheme.Home
                destinations={destinations}
                search={<starterTheme.Search groups={groups.filter(isDestination)} />}
                count={featuredRentals.length}
                results={
                    <RecipeExample
                        recipeId="catalog-list"
                        subject={manager}
                        subjects={featuredRentals}
                    >
                        <ProvenancePropertyResults
                            serverDriven
                            mapComponent={starterTheme.ResultsMap}
                            products={featuredRentals}
                            stayUrlSearchParams={requestedSearch}
                            className="kismet-home-results"
                            showActionBar={false}
                            showSavedStays={false}
                            imageAspectRatio="4 / 3"
                            style={{ '--kismet-results-gap': '1rem' }}
                            availability={availability ?? null}
                        />
                    </RecipeExample>
                }
            />
        </Kismet.Page>
    );
}
