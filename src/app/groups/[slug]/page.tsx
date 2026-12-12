/** Phase 3B group composite: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 *
 * Canonical stay URL adoption (Linear KIS-17819; contract: KIS-17817
 * stay-query): the group page parses its stay state with the SDK's
 * `parseStayQuery`, orders results by the canonical sort key, and sends every
 * property hand-off link out with the canonical stay query attached.
 *
 * KIS-21298: the route renders <Kismet.Page> with its PROPERTY_GROUP
 * definition, and generateMetadata returns the definition-built set via
 * toNextMetadata (the stay query orders the definition's rentals).
 */
import { env } from '@/env';
import { InstalledLineOffer } from '@/themes/editorial/installed-line-offer';
import { linePerkId } from '@/lib/kismet/line-award';
import { kismetDataConfig } from '@/lib/kismet/config';
import { notFound } from 'next/navigation';
import { definePage, KismetPageType } from '@kismet-tech/sdk';
import { toNextMetadata } from '@kismet-tech/sdk/next';
import { Kismet, type KismetPagePropsFor } from '@kismet-tech/sdk/react';
import { GraphLinks } from '@kismet-tech/sdk/schema';
import { isDestination } from '@/lib/kismet/catalog-line';
import { starterTheme } from '@/themes/active';
import { ProvenancePropertyResults } from '@/components/fixtures/provenance-elements';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { siteDefinition } from '@/lib/kismet/routes';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import {
    getBookableProductGroup,
    listBookableProductGroups,
    listGroupMembers,
} from '@/lib/kismet/data';
import {
    stayQueryFromPage,
    vacationRentalListOptionsFromStayQuery,
    type PageSearchParameters,
} from '@/lib/stay-query';

type GroupPageProps = {
    readonly params: Promise<{ slug: string }>;
    readonly searchParams: Promise<PageSearchParameters>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: GroupPageProps) {
    const group = await getBookableProductGroup((await params).slug);
    if (!group) return {};
    const groupPageDefinition = await loadGroupPageDefinition(group);
    return toNextMetadata(groupPageDefinition, siteDefinition);
}

/** The PROPERTY_GROUP definition: one read drives the share card and the graph. */
async function loadGroupPageDefinition(
    group: NonNullable<Awaited<ReturnType<typeof getBookableProductGroup>>>
) {
    return definePage({
        type: KismetPageType.PROPERTY_GROUP,
        canonicalUrl: `${canonicalSiteOrigin()}/groups/${group.slug}`,
        title: group.name,
        ...(group.description ? { description: group.description } : {}),
        data: { group, rentals: [] },
    });
}

export default async function GroupDetailPage({ params, searchParams }: GroupPageProps) {
    const groupSlug = (await params).slug;
    const requestedSearchParameters = await searchParams;
    const stayQuery = stayQueryFromPage(requestedSearchParameters);
    const group = await getBookableProductGroup(groupSlug);
    if (!group) notFound();
    const allGroups = await listBookableProductGroups();
    // The list call carries the requested SortKey (KIS-17774): the data
    // client orders the route's full group server-side; the route slug stays
    // authoritative over any group value in the stay query.
    const members = await listGroupMembers({
        ...vacationRentalListOptionsFromStayQuery(stayQuery),
        group: group.slug,
    });
    const hasInstalledBinding = kismetDataConfig.mode === 'live' &&
        Boolean(linePerkId(env.KISMET_LINE_OFFERS, group.collection.slug, group.id));
    const pinnedIds = hasInstalledBinding ? undefined : group.landingPage?.offer?.scope;
    const eligible = pinnedIds?.lineId === group.id ? new Set(pinnedIds.productIds) : null;
    const products = eligible ? members.filter(member => eligible.has(member.id)) : members;
    const groupPageDefinition = await loadGroupPageDefinition(group);
    // The served definition carries the stay-ordered rentals (the metadata
    // path carries the group itself; per-query ordering is presentation).
    const stayOrderedGroupDefinition = {
        ...groupPageDefinition,
        page: { ...groupPageDefinition.page, data: { group, rentals: products } },
    };
    const pageProps = {
        site: siteDefinition,
        page: stayOrderedGroupDefinition,
    } as KismetPagePropsFor<KismetPageType.PROPERTY_GROUP>;
    const siblings = allGroups.filter(candidate => candidate.id !== group.id);
    return (
        <Kismet.Page {...pageProps}>
            <div className="machine-links"><GraphLinks entity={group} label="Collection resources" /></div>
            <RecipeExample recipeId="group-detail" subject={group} subjects={products} showLabel={false}>
                <starterTheme.Group
                    group={group}
                    related={siblings}
                    memberOffer={hasInstalledBinding ? <InstalledLineOffer slug={group.slug} /> : undefined}
                    count={products.length}
                    search={<starterTheme.Search groups={[group, ...siblings.filter(isDestination)]} initialGroup={group.slug} />}
                    results={
                        <RecipeExample recipeId="property-results" subjects={products} showLabel={false}>
                            <ProvenancePropertyResults
                                products={products}
                                collectionSlug={group.collection.slug}
                                stayUrlSearchParams={requestedSearchParameters}
                                mapComponent={starterTheme.ResultsMap}
                                serverDriven={false}
                                filterToolbar
                                showActionBar={false}
                                imageAspectRatio="4 / 3"
                            />
                        </RecipeExample>
                    }
                />
            </RecipeExample>
        </Kismet.Page>
    );
}
