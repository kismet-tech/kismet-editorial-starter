/**
 * Static discovery markers map rendered implementation IDs back to this clone.
 * The SDK runner reads literal implementation props without importing app code.
 * Phase 3B reference: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 * Reference: Kismet-SDK/docs/evaluation/decisions.md (D27).
 */
// implementation="fixtures-starter/catalog-grid"
// implementation="fixtures-starter/property-detail-fixture"
// implementation="fixtures-starter/configured-test-checkout"
// implementation="fixtures-starter/property-sharing"
// implementation="fixtures-starter/property-review-list"
// implementation="fixtures-starter/agent-surfaces"
// implementation="fixtures-starter/curated-property-row"
// implementation="fixtures-starter/property-card"
// The package's guest-visible card declares its own contract and field markers.
// implementation="@kismet-tech/fixtures/VacationRentalCard"
// The detail page's visible review cards and policy links declare their own provenance
// (fixtures KIS-21668); without these markers the recipe runner reports missing-source.
// implementation="@kismet-tech/fixtures/PropertyReviewList"
// implementation="@kismet-tech/fixtures/PolicyLinks"
// implementation="fixtures-starter/stay-search"
// implementation="fixtures-starter/blog-index"
// implementation="fixtures-starter/blog-detail"
// implementation="fixtures-starter/group-index"
// implementation="fixtures-starter/property-results-fixture"
// implementation="fixtures-starter/group-detail"
// implementation="fixtures-starter/nightly-calendar"
// implementation="fixtures-starter/availability-results"
// implementation="fixtures-starter/semantic-results"
// implementation="fixtures-starter/property-policy-list"
// implementation="fixtures-starter/fixture-plan"
// implementation="fixtures-starter/guest-auth-bff"
// Recipe route: src/app/account/sign-in/page.tsx
// implementation="fixtures-starter/guest-account"
// implementation="fixtures-starter/sandbox-booking-request"
// implementation="fixtures-starter/data-mode-boundary"
export const kismetImplementationMapSchemaVersion = 1;
