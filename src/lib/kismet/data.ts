import { readResults } from '@/lib/read-results';
import 'server-only';
import { cache } from 'react';
import { readPublishedGroups } from './published-groups';
import { readCatalogPages } from './public-catalog-reads';
import { isPublishedSlug } from './published-slugs';

import {
    createKismetClient,
    KismetApiError,
    type Article,
    type ArticleSummary,
    type BookableProductGroup,
    type BookableProductSearchOptions,
    type BookableProductSearchResult,
    type CollectionAvailability,
    type CollectionAvailabilityOptions,
    type FixtureManifest,
    type FixtureRegistry,
    type VacationRentalCalendar,
    type VacationRentalDetail,
    type VacationRentalManager,
    type VacationRentalPolicies,
    type VacationRentalReviewsPage,
    type VacationRentalSummary,
    type VacationRentalListOptions,
} from '@kismet-tech/sdk/server';
import type { VacationRentalBeforeYouBook } from '@kismet-tech/sdk';
import { kismetDataConfig, KismetConfigurationError, kismetTrackingEnabled } from './config';
import { getFixtureClient } from './fixture-runtime';

/** Optional detail relationships introduced by the Blog and Group parity phase.
 * Reference: Kismet-SDK/thoughts/ledgers/LEDGER-kismet-recipe-conformance.md.
 */
export type KismetArticleDetail = Article & {
    readonly relatedArticleIds?: readonly string[];
    readonly featuredVacationRentalIds?: readonly string[];
};
export type KismetGroupDetail = BookableProductGroup & {
    readonly line?: { readonly id: string; readonly type: string };
    readonly landingPage?: import('./line-landing-preview').LineLandingPreview;
    readonly content?: {
        readonly bodyHtml?: string;
        readonly faqs: readonly { readonly question: string; readonly answerHtml: string }[];
    };
    readonly reviews?: {
        readonly aggregate: { readonly overallRating: number; readonly reviewCount: number } | null;
        readonly featured: readonly {
            readonly id: string;
            readonly vacationRentalId: string;
            readonly reviewerDisplayName: string;
            readonly reviewText: string;
            readonly overallRating: number;
        }[];
    };
    readonly stories?: readonly {
        readonly id: string;
        readonly slug: string;
        readonly title: string;
        readonly excerpt?: string;
    }[];
};

export const dataMode = kismetDataConfig.mode;

const client =
    dataMode === 'live'
        ? createKismetClient({
              apiKey: kismetDataConfig.apiKey!,
              baseUrl: kismetDataConfig.baseUrl!,
              collection: kismetDataConfig.collection,
          })
        : null;

/** Read the key's credential (cached by the SDK); explain a rejected key in plain words (Kismet-ubo8ij.9). */
async function readLiveCredential(liveClient: NonNullable<typeof client>) {
    try {
        return await liveClient.credential.get();
    } catch (error) {
        if (error instanceof KismetApiError && (error.status === 401 || error.status === 403)) {
            throw new KismetConfigurationError(
                `Kismet rejected KISMET_SECRET_KEY (${error.code}). Check the key in .env.local is a current server key (kismet_sk_…) for this environment, or switch back to KISMET_DATA_MODE=test.`
            );
        }
        throw error;
    }
}

export async function getDataClient() {
    if (!client) return getFixtureClient();
    // An explicit KISMET_COLLECTION skips the lookup, as it does in the SDK.
    if (!kismetDataConfig.collection) await readLiveCredential(client);
    return client;
}

/** The key's collection slug for the k.js tracker; undefined for sample data or a loopback API. */
export async function getTrackerCollection(): Promise<string | undefined> {
    if (!client || !kismetTrackingEnabled) return undefined;
    if (kismetDataConfig.collection) return kismetDataConfig.collection;
    return (await readLiveCredential(client)).collection.slug;
}

async function optional<T>(read: () => Promise<T>): Promise<T | undefined> {
    try {
        return await read();
    } catch (error) {
        if (error instanceof KismetApiError && error.status === 404) return undefined;
        throw error;
    }
}

export async function getManager(): Promise<VacationRentalManager> {
    return (await getDataClient()).vacationRentalManager.get();
}

export async function listFixtureManifests(): Promise<FixtureRegistry | undefined> {
    return (await getDataClient()).fixture.list();
}

export async function getFixtureManifest(fixtureId: string): Promise<FixtureManifest | undefined> {
    const dataClient = await getDataClient();
    return optional(() => dataClient.fixture.get(fixtureId));
}

export async function listVacationRentals(
    options: VacationRentalListOptions = {}
): Promise<VacationRentalSummary[]> {
    const dataClient = await getDataClient();
    const page = await dataClient.vacationRental.list({
        ...options,
        limit: options.limit ?? 50,
    });
    return page.data;
}

export async function listGroupMembers(options: VacationRentalListOptions & { group: string }) {
    const client = await getDataClient();
    return readCatalogPages((cursor) =>
        client.vacationRental.list({ ...options, limit: 50, cursor })
    );
}

export async function searchBookableProducts(
    query: string,
    criteria: Pick<
        BookableProductSearchOptions,
        'group' | 'checkIn' | 'checkOut' | 'guests' | 'petsAllowed'
    > = {}
): Promise<BookableProductSearchResult> {
    return (await getDataClient()).bookableProduct.search({ query, topK: 12, ...criteria });
}

export async function getCollectionAvailability(
    options: CollectionAvailabilityOptions
): Promise<CollectionAvailability> {
    return (await getDataClient()).vacationRental.availability.get(options);
}

export async function listBookableProductGroups(): Promise<BookableProductGroup[]> {
    if (client) {
        const collection = kismetDataConfig.collection ?? (await readLiveCredential(client)).collection.slug;
        const access = { collection, apiKey: kismetDataConfig.apiKey!, baseUrl: kismetDataConfig.baseUrl! };
        return readCatalogPages(cursor => readPublishedGroups(access, cursor));
    }
    const fixture = await getDataClient();
    return readCatalogPages(cursor => fixture.bookableProductGroup.list({ cursor, limit: 50 }));
}

export const getBookableProductGroup = cache(async function getBookableProductGroup(
    identifier: string
): Promise<KismetGroupDetail | undefined> {
    if (!(await isPublishedSlug('group', identifier))) return undefined;
    const dataClient = await getDataClient();
    return optional(() => dataClient.bookableProductGroup.get(identifier)) as Promise<
        KismetGroupDetail | undefined
    >;
});

export async function getVacationRental(slug: string): Promise<VacationRentalDetail | undefined> {
    const dataClient = await getDataClient();
    return optional(() => dataClient.vacationRental.get(slug));
}

export const getPublishedVacationRental = cache(async (slug: string) => {
    if (!(await isPublishedSlug('home', slug))) return undefined;
    return getVacationRental(slug);
});

/** The calendar window the SDK computes itself (KIS-21709: one year of nights from `start`);
 * this site no longer clips it (KIS-21713). Pass start/end only for an explicit window.
 */
export async function getVacationRentalCalendar(
    slug: string,
    start?: string,
    end?: string
): Promise<VacationRentalCalendar | undefined> {
    if (!(await isPublishedSlug('home', slug))) return undefined;
    const dataClient = await getDataClient();
    return optional(() =>
        dataClient.vacationRental.calendar.get(slug, start || end ? { start, end } : undefined)
    );
}

export async function listVacationRentalReviews(slug: string): Promise<VacationRentalReviewsPage> {
    return (await getDataClient()).vacationRental.reviews.list(slug, { limit: 12 });
}

export async function listVacationRentalPolicies(slug: string): Promise<VacationRentalPolicies> {
    return (await getDataClient()).vacationRental.policies.list(slug);
}

export async function getVacationRentalBeforeYouBook(
    slug: string
): Promise<VacationRentalBeforeYouBook> {
    return (await getDataClient()).vacationRental.beforeYouBook.get(slug);
}

export async function listArticles(): Promise<ArticleSummary[]> {
    return (await getDataClient()).article.list({ limit: 50 }).then(({ data }) => data);
}

export async function getArticle(slug: string): Promise<KismetArticleDetail | undefined> {
    const dataClient = await getDataClient();
    return optional(() => dataClient.article.get(slug)) as Promise<KismetArticleDetail | undefined>;
}

export async function listArticleSlugs(): Promise<string[]> {
    return (await listArticles()).map(({ slug }) => slug);
}

export async function readCatalogResults(
    options: VacationRentalListOptions,
    query: Record<string, string | string[] | undefined>,
    fullScope: boolean
) {
    const client = await getDataClient();
    const read = (cursor?: string) =>
        client.vacationRental.list({ ...options, limit: fullScope ? 50 : 24, cursor });
    try {
        return await readResults(read, query, fullScope);
    } catch (error) {
        if (
            !fullScope &&
            query.resultsCursor &&
            error instanceof KismetApiError &&
            error.code === 'INVALID_CURSOR'
        ) {
            return readResults(read, { ...query, resultsCursor: undefined }, false);
        }
        throw error;
    }
}
