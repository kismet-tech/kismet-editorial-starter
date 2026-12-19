/**
 * Phase 3B typed CUSTOM route: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 * Natural dated-results route for the availability recipe. Its canonical URL
 * is /properties (KIS-21298): the dated view demonstrates the results page,
 * it is not its own indexable page.
 * Reference: Kismet-SDK/docs/evaluation/decisions.md (D27).
 */
import Link from '@/components/site-link';
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { loadAvailabilityPageDefinition } from '@/lib/kismet/page-definitions';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { getCollectionAvailability } from '@/lib/kismet/data';
import { getSiteLinkContext } from '@/lib/kismet/links';
import { resolveEntityHref } from '@kismet-tech/sdk/links';
// KIS-21577: the demo stay rolls with the calendar — hard-coded literals
// (2026-10-10) aged past the API's "checkIn must be today or later" rule.
import { demoStayDates } from '@/lib/demo-stay-dates.mjs';

const availabilityRoute = kismetPageRoutes.defineStaticPageRoute(loadAvailabilityPageDefinition);

// KIS-21577 repair: defineStaticPageRoute is only a per-request React cache()
// wrapper and the SDK transport sets no fetch caching, so without segment
// config Next prerenders this route once at build and serves it forever —
// after the 21-day demo lead passes, the frozen page carries a past checkIn
// into its /properties links again. A 1-hour revalidate bounds staleness far
// under that lead: the worst a served page can lag the UTC-midnight rollover
// is one hour, showing check-in today+20 — still strictly future. Body and
// metadata render from the same route segment, so one cache entry keeps the
// rolling dates aligned across both.
export const revalidate = 3600;

export const generateMetadata = availabilityRoute.generateMetadata;

async function AvailabilityResultsBody() {
    const [availabilityResults, siteLinkContext] = await Promise.all([
        getCollectionAvailability({ ...demoStayDates(), guests: 2 }),
        getSiteLinkContext(),
    ]);
    // KIS-18819: each result links to the property's declared page, carrying the searched stay.
    const propertyHref = (propertySlug: string) =>
        resolveEntityHref(
            { entity: { type: 'vacation_rental', slug: propertySlug } },
            {
                links: siteLinkContext,
                stay: {
                    checkIn: availabilityResults.meta.checkIn,
                    checkOut: availabilityResults.meta.checkOut,
                    guests: 2,
                },
            }
        ) ?? '/properties';
    return (
        <main id="main-content">
            <section className="page-hero">
                <div className="shell">
                    <p className="eyebrow">Dated search</p>
                    <h1>Stays for an upcoming coast break.</h1>
                    <p className="lede">
                        Availability is checked for the selected dates without turning indicative
                        pricing into a final quote.
                    </p>
                </div>
            </section>
            <RecipeExample recipeId="availability-search" className="section shell">
                <h2>
                    {availabilityResults.meta.checkIn} to {availabilityResults.meta.checkOut}
                </h2>
                <p className="truth-note">Indicative before-tax pricing only—not a quote.</p>
                <ul>
                    {availabilityResults.data.map((availabilityResult) => (
                        <li key={availabilityResult.id}>
                            <Link href={propertyHref(availabilityResult.slug)}>
                                {availabilityResult.slug}
                            </Link>
                            :{' '}
                            {availabilityResult.available === null
                                ? 'Availability unknown'
                                : availabilityResult.available
                                  ? 'Available'
                                  : 'Unavailable'}
                            {availabilityResult.display
                                ? ` · $${availabilityResult.display.totalBeforeTaxMinor / 100} indicative before tax`
                                : ''}
                        </li>
                    ))}
                </ul>
            </RecipeExample>
        </main>
    );
}

export default availabilityRoute.renderPage(AvailabilityResultsBody);
