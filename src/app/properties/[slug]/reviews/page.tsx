/** Phase 3B REVIEWS route: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { notFound } from 'next/navigation';
import { KismetPageType } from '@kismet-tech/sdk';
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { loadPropertyReviewsPageDefinition } from '@/lib/kismet/page-definitions';
import type { KismetNextPageBodyProps } from '@kismet-tech/sdk/next/server';
import { ProvenancePropertyDetail } from '@/components/fixtures/provenance-elements';
import { RecipeExample } from '@/components/recipes/recipe-example';
import {
    getPublishedVacationRental,
    listVacationRentalPolicies,
    listVacationRentalReviews,
} from '@/lib/kismet/data';
import { withVacationRentalReviewEntityType } from '@/lib/kismet/review-provenance';

type PropertyReviewsRouteProps = { readonly params: Promise<{ slug: string }> };

const propertyReviewsRoute = kismetPageRoutes.definePageRoute<PropertyReviewsRouteProps>(
    loadPropertyReviewsPageDefinition,
    (props) => props.params.then(({ slug }) => slug)
);

export const generateMetadata = propertyReviewsRoute.generateMetadata;

async function PropertyReviewsBody({ page }: KismetNextPageBodyProps) {
    if (page.page.type !== KismetPageType.REVIEWS) notFound();
    const propertySlug = page.page.data.property.slug;
    const [property, reviews, policies] = await Promise.all([
        getPublishedVacationRental(propertySlug),
        listVacationRentalReviews(propertySlug),
        listVacationRentalPolicies(propertySlug),
    ]);
    if (!property) notFound();
    const reviewRecipeSubjects = withVacationRentalReviewEntityType(reviews.data);
    return (
        <main id="main-content" className="section shell">
            <h1>Guest reviews for {property.name}</h1>
            <RecipeExample
                recipeId="rental-reviews"
                subject={property}
                subjects={reviewRecipeSubjects}
            >
                <ProvenancePropertyDetail
                    product={property}
                    reviews={reviews}
                    policies={policies.data}
                    className="kismet-property-reviews"
                />
            </RecipeExample>
        </main>
    );
}

export default propertyReviewsRoute.renderPage(PropertyReviewsBody);
