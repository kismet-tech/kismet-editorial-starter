/** Phase 3B review field evidence: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import type { VacationRentalReview } from '@kismet-tech/sdk/server';

/** Add the public entity kind required by Kismet.Field without changing review content. */
export function withVacationRentalReviewEntityType(
    vacationRentalReviews: readonly VacationRentalReview[]
) {
    return vacationRentalReviews.map((vacationRentalReview) => ({
        ...vacationRentalReview,
        type: 'vacationRentalReview',
    }));
}
