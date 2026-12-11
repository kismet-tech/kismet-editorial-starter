/** Natural-language results route for the semantic discovery recipe. */
import { KismetPageType } from '@kismet-tech/sdk';
import { toNextMetadata } from '@kismet-tech/sdk/next';
import { Kismet, type KismetPagePropsFor } from '@kismet-tech/sdk/react';
import { ProvenancePropertyResults } from '@/components/fixtures/provenance-elements';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { siteDefinition } from '@/lib/kismet/routes';
import { loadDiscoveryPageDefinition } from '@/lib/kismet/page-definitions';
import {
    dataMode,
    getManager,
    listBookableProductGroups,
    listVacationRentals,
    searchBookableProducts,
} from '@/lib/kismet/data';
import { stayQueryFromPage, type PageSearchParameters } from '@/lib/stay-query';
import { starterTheme } from '@/themes/active';

type DiscoveryProps = { readonly searchParams: Promise<PageSearchParameters> };

export async function generateMetadata() {
    return toNextMetadata(await loadDiscoveryPageDefinition(), siteDefinition);
}

export default async function DiscoveryPage({ searchParams }: DiscoveryProps) {
    const requestedSearch = await searchParams;
    const { q } = requestedSearch;
    const stay = stayQueryFromPage(requestedSearch);
    const discoveryQuery =
        (typeof q === 'string' ? q.trim().slice(0, 200) : '') ||
        'quiet waterfront stay with room for four';
    const [searchResults, vacationRentals, groups, manager] = await Promise.all([
        searchBookableProducts(discoveryQuery, {
            group: stay.group,
            checkIn: stay.checkIn,
            checkOut: stay.checkOut,
            // Avoid overriding a party inferred from free text with the parser default.
            guests: requestedSearch.guests ? stay.guests : undefined,
            petsAllowed: stay.pets ? true : undefined,
        }),
        listVacationRentals(),
        starterTheme ? listBookableProductGroups() : [],
        getManager(),
    ]);
    const rankedVacationRentals = searchResults.ranked.flatMap((searchResult) => {
        const matchingVacationRental = vacationRentals.find(
            (vacationRental) => vacationRental.slug === searchResult.product.slug
        );
        return matchingVacationRental ? [matchingVacationRental] : [];
    });
    const fixedSample =
        dataMode === 'test' && searchResults.query.toLowerCase() !== discoveryQuery.toLowerCase();
    const title = fixedSample ? 'Sample search results' : `Matches for “${searchResults.query}”`;
    const relevanceNote = fixedSample
        ? 'This preview shows the sample catalog’s fixed search example.'
        : 'Relevance matches. Availability depends on your dates.';
    const page = await loadDiscoveryPageDefinition();
    const pageProps = { site: siteDefinition, page } as KismetPagePropsFor<KismetPageType.CUSTOM>;
    const results = (
        <RecipeExample
            recipeId="semantic-search"
            className={starterTheme ? undefined : 'section shell'}
        >
            {(searchResults.graphRelaxed || searchResults.localityRelaxed || !starterTheme) && (
                <p className="truth-note">
                    {searchResults.graphRelaxed || searchResults.localityRelaxed
                        ? 'One or more discovery constraints were relaxed.'
                        : 'No discovery constraints were relaxed.'}
                </p>
            )}
            <ProvenancePropertyResults
                stayUrlSearchParams={requestedSearch}
                products={rankedVacationRentals}
                collectionSlug={manager.slug}
                filterToolbar={Boolean(starterTheme)}
                mapComponent={starterTheme?.ResultsMap}
                showActionBar={starterTheme ? false : undefined}
                showSavedStays={starterTheme ? false : undefined}
                imageAspectRatio={starterTheme ? '4 / 3' : undefined}
            />
        </RecipeExample>
    );

    return (
        <Kismet.Page {...pageProps}>
            {starterTheme ? (
                <starterTheme.Results
                    title={title}
                    count={rankedVacationRentals.length}
                    search={<starterTheme.Search groups={groups} />}
                    detail={<p className="truth-note">{relevanceNote}</p>}
                >
                    {results}
                </starterTheme.Results>
            ) : (
                <main id="main-content">
                    <section className="page-hero">
                        <div className="shell">
                            <p className="eyebrow">Natural-language search</p>
                            <h1>{title}</h1>
                            <p className="lede">
                                {fixedSample
                                    ? relevanceNote
                                    : 'Relevance matches in Kismet’s ranked order. Availability depends on your dates.'}
                            </p>
                        </div>
                    </section>
                    {results}
                </main>
            )}
        </Kismet.Page>
    );
}
