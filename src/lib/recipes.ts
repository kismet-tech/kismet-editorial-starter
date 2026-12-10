/**
 * Exhaustive SDK-starter recipe presentation registry.
 * Phase 3B reference: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 * Reference: Kismet-SDK/docs/evaluation/decisions.md (D27) and
 * Kismet-SDK/docs/evaluation/autohelix-recipe-loop.md.
 */
import {
    KISMET_DEVELOPER_RECIPES,
    KISMET_TESTED_RECIPE_IDS,
    type KismetDeveloperRecipe,
    type KismetTestedRecipeId,
} from '@kismet-tech/sdk/recipes';

/** The recipes this starter implements: the SDK's tested recipe ids, never a local copy. */
export const kismetRecipeIds = KISMET_TESTED_RECIPE_IDS;

export type KismetRecipeId = KismetTestedRecipeId;

export interface RecipeShowcaseDefinition {
    readonly recipeId: KismetRecipeId;
    readonly implementationId: string;
    readonly implementationPath: string;
    readonly primaryRoute: string;
    readonly dataProperties: readonly string[];
}

export const recipeShowcaseDefinitions: Record<KismetRecipeId, RecipeShowcaseDefinition> = {
    'form-submission': showcase(
        'form-submission',
        'sample-enquiry',
        'src/app/contact/page.tsx',
        '/contact',
        ['enquiry.email', 'enquiry.message', 'enquiry.confirmation']
    ),
    'catalog-list': showcase(
        'catalog-list',
        'catalog-grid',
        'src/app/properties/page.tsx',
        '/properties',
        ['manager.name', 'vacationRental.id', 'vacationRental.slug']
    ),
    'rental-detail': showcase(
        'rental-detail',
        'property-detail-fixture',
        'src/app/properties/[slug]/page.tsx',
        '/properties/fern-ridge-cabin',
        [
            'vacationRental.name',
            'vacationRental.description',
            'vacationRental.media',
            'vacationRental.capacity',
        ]
    ),
    'rental-reviews': showcase(
        'rental-reviews',
        'property-review-list',
        'src/app/properties/[slug]/reviews/page.tsx',
        '/properties/fern-ridge-cabin/reviews',
        ['review.reviewText', 'review.overallRating', 'review.reviewerDisplayName']
    ),
    'ai-readable-site': showcase(
        'ai-readable-site',
        'agent-surfaces',
        'src/components/site-shell.tsx',
        '/#site-intelligence',
        ['vacationRental.id', 'vacationRental.links', 'site.routes']
    ),
    'curated-groups': showcase(
        'curated-groups',
        'curated-property-row',
        'src/app/groups/page.tsx',
        '/groups',
        [
            'bookableProductGroup.name',
            'bookableProductGroup.description',
            'bookableProductGroup.memberCount',
        ]
    ),
    'property-card': showcase(
        'property-card',
        'property-card',
        'src/components/cards.tsx',
        '/properties',
        [
            'vacationRental.name',
            'vacationRental.media.hero.url',
            'vacationRental.pricing.nightlyFrom',
        ]
    ),
    'stay-search-form': showcase(
        'stay-search-form',
        'stay-search',
        'src/components/search-panel.tsx',
        '/properties',
        ['search.checkIn', 'search.checkOut', 'search.guests']
    ),
    'configured-checkout': showcase(
        'configured-checkout',
        'configured-test-checkout',
        'src/app/properties/[slug]/page.tsx',
        '/properties/fern-ridge-cabin',
        ['checkout.intent', 'checkout.quote', 'checkout.authority']
    ),
    'property-sharing': showcase(
        'property-sharing',
        'property-sharing',
        'src/app/properties/[slug]/page.tsx',
        '/properties/fern-ridge-cabin',
        ['vacationRental.links', 'vacationRental.canonicalUrl']
    ),
    'blog-index': showcase('blog-index', 'blog-index', 'src/app/blog/page.tsx', '/blog', [
        'article.id',
        'article.title',
        'article.slug',
        'article.categories',
    ]),
    'blog-detail': showcase(
        'blog-detail',
        'blog-detail',
        'src/app/blog/[slug]/page.tsx',
        '/blog/autumn-on-the-coast',
        [
            'article.title',
            'article.body',
            'article.relatedArticleIds',
            'article.featuredVacationRentalIds',
        ]
    ),
    'group-index': showcase('group-index', 'group-index', 'src/app/groups/page.tsx', '/groups', [
        'bookableProductGroup.id',
        'bookableProductGroup.slug',
        'bookableProductGroup.memberCount',
    ]),
    'property-results': showcase(
        'property-results',
        'property-results-fixture',
        'src/app/groups/[slug]/page.tsx',
        '/groups/waterfront-escapes',
        ['vacationRental.id', 'vacationRental.capacity', 'vacationRental.location.geo']
    ),
    'group-detail': showcase(
        'group-detail',
        'group-detail',
        'src/app/groups/[slug]/page.tsx',
        '/groups/waterfront-escapes',
        [
            'bookableProductGroup.content.faqs',
            'bookableProductGroup.reviews.featured',
            'bookableProductGroup.stories (story titles)',
            'bookableProductGroup.siblingGroups',
        ]
    ),
    'nightly-calendar': showcase(
        'nightly-calendar',
        'nightly-calendar',
        'src/app/properties/[slug]/page.tsx',
        '/properties/fern-ridge-cabin',
        ['calendarNight.date', 'calendarNight.available', 'calendarNight.nightlyRate']
    ),
    'availability-search': showcase(
        'availability-search',
        'availability-results',
        'src/app/properties/availability/page.tsx',
        '/properties/availability',
        ['availability.checkIn', 'availability.checkOut', 'availability.available']
    ),
    'semantic-search': showcase(
        'semantic-search',
        'semantic-results',
        'src/app/properties/discover/page.tsx',
        '/properties/discover',
        ['searchResult.product.slug', 'searchResult.score', 'searchResult.reason']
    ),
    'property-policies': showcase(
        'property-policies',
        'property-policy-list',
        'src/app/properties/[slug]/page.tsx',
        '/properties/fern-ridge-cabin',
        ['policy.title', 'policy.url', 'policy.policyType']
    ),
    'before-you-book': showcase(
        'before-you-book',
        'before-you-book',
        'src/app/properties/[slug]/page.tsx',
        '/properties/fern-ridge-cabin#before-you-book',
        ['beforeYouBook.text', 'beforeYouBook.sources']
    ),
    'fixture-planning': showcase(
        'fixture-planning',
        'fixture-plan',
        'src/app/about/page.tsx',
        '/about#data-status',
        ['fixture.status', 'fixture.coverage', 'fixture.operations']
    ),
    'headless-guest-auth': showcase(
        'headless-guest-auth',
        'guest-auth-bff',
        'src/app/account/page.tsx',
        '/account',
        ['guestSession.httpOnlyCookie', 'guestSession.csrfToken']
    ),
    'guest-account-and-saves': showcase(
        'guest-account-and-saves',
        'guest-account',
        'src/app/account/page.tsx',
        '/account',
        ['guest.id', 'guest.savedVacationRentalIds']
    ),
    'test-booking-request': showcase(
        'test-booking-request',
        'sandbox-booking-request',
        'src/components/stay-picker.tsx',
        '/properties/fern-ridge-cabin',
        ['bookingRequest.checkIn', 'bookingRequest.checkOut', 'bookingRequest.confirmationCode']
    ),
    'fixture-live-promotion': showcase(
        'fixture-live-promotion',
        'data-mode-boundary',
        'src/app/about/page.tsx',
        '/about#data-status',
        ['configuration.mode', 'configuration.collection', 'configuration.baseUrl']
    ),
};

function showcase(
    recipeId: KismetRecipeId,
    implementationId: string,
    implementationPath: string,
    primaryRoute: string,
    dataProperties: readonly string[]
): RecipeShowcaseDefinition {
    return {
        recipeId,
        implementationId: `fixtures-starter/${implementationId}`,
        implementationPath,
        primaryRoute,
        dataProperties,
    };
}

/**
 * Sections that render a Kismet Element are labeled with the Element's name, not the recipe.
 * Kismet-ubo8ij.10. Starter-built sections (auth, checkout, calendar…) keep their recipe label.
 * scripts/check-element-labels.mjs derives its expected labels from this map + each primaryRoute.
 * VacationRentalCard joins when a standalone card renders on a route (Kismet-ubo8ij.11).
 */
/** Component exports of @kismet-tech/fixtures that are Elements (not helpers or aliases). */
export type ElementComponentName = Extract<
    keyof typeof import('@kismet-tech/fixtures'),
    `VacationRental${string}` | `PublishedArticle${string}` | `NaturalLanguageSearch${string}`
>;

export const elementComponentNameByRecipeId: Partial<Record<KismetRecipeId, ElementComponentName>> =
    {
        'catalog-list': 'VacationRentalResults',
        'semantic-search': 'VacationRentalResults',
        'property-results': 'VacationRentalResults',
        'rental-detail': 'VacationRentalDetail',
        'rental-reviews': 'VacationRentalDetail',
        'group-index': 'VacationRentalGroupIndex',
        'group-detail': 'VacationRentalGroupPage',
        'blog-index': 'PublishedArticleIndex',
        'blog-detail': 'PublishedArticleDetail',
    };

export function getRecipeDefinition(recipeId: KismetRecipeId): KismetDeveloperRecipe {
    const recipeDefinition = KISMET_DEVELOPER_RECIPES.find(
        (candidateRecipeDefinition) => candidateRecipeDefinition.id === recipeId
    );
    if (recipeDefinition) return recipeDefinition;
    throw new Error(`Missing canonical recipe definition: ${recipeId}`);
}

export function isKismetRecipeId(candidateRecipeId: string): candidateRecipeId is KismetRecipeId {
    return (kismetRecipeIds as readonly string[]).includes(candidateRecipeId);
}
