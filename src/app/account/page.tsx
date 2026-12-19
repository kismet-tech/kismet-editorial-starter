/**
 * Site-owned guest account surface for saved-stay actions.
 * Phase 3B typed CUSTOM route: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 * Reference: Kismet-SDK/docs/evaluation/decisions.md (D27).
 *
 * KIS-21298: exposure private — the page renders for signed-in guests but
 * stays out of indexes (robots noindex) and never ships a share card.
 */
import { definePage, KismetPageExposure, KismetPageType } from '@kismet-tech/sdk';
import Link from '@/components/site-link';
import { kismetPageRoutes, siteDefinition } from '@/lib/kismet/routes';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import { GuestAccountControl } from '@/components/guest-account-control';
import { getSiteLinkContext } from '@/lib/kismet/links';
import { RecipeExample } from '@/components/recipes/recipe-example';
import {
    isGoogleSignInEnabled,
    isPartnerPasskeyPreviewEnabled,
    isKismetGuestAuthConfigured,
    isKismetRecipeFixtureMode,
} from '@/lib/kismet/auth';
import { getTrackerCollection, listVacationRentals } from '@/lib/kismet/data';
import { env } from '@/env';

async function loadAccountPageDefinition() {
    return definePage({
        type: KismetPageType.CUSTOM,
        exposure: KismetPageExposure.PRIVATE,
        canonicalUrl: `${canonicalSiteOrigin()}/account`,
        title: 'Guest account',
        data: { body: 'Signed-in guests can view saved stays and account details.' },
    });
}

const accountRoute = kismetPageRoutes.defineStaticPageRoute(loadAccountPageDefinition);

export const generateMetadata = accountRoute.generateMetadata;

async function AccountBody() {
    const [vacationRentals, siteLinkContext, guestSavesCollectionSlug] = await Promise.all([
        listVacationRentals(),
        getSiteLinkContext(),
        getTrackerCollection(),
    ]);
    const recipeGuestAuthTestConfigurationExists =
        process.env.NODE_ENV !== 'production' &&
        env.KISMET_BOOKING_MODE === 'TEST' &&
        env.KISMET_SECRET_KEY?.startsWith('kismet_sk_test_') === true &&
        Boolean(env.KISMET_API_BASE_URL?.trim());
    const recipeGuestAuthFixtureModeIsActive =
        isKismetRecipeFixtureMode() || recipeGuestAuthTestConfigurationExists;
    const guestAuthIsConfigured =
        isKismetGuestAuthConfigured() || recipeGuestAuthFixtureModeIsActive;
    const recipeGuestAuthShouldStartOpen = recipeGuestAuthFixtureModeIsActive;
    const siteName = siteDefinition.name;
    return (
        <main id="main-content">
            <section className="page-hero">
                <div className="shell">
                    <p className="eyebrow">Guest account</p>
                    <h1>Keep the coast within reach.</h1>
                    <p className="lede">
                        Sign in without leaving this booking site, then return to the homes you
                        saved.
                    </p>
                    <Link href="/account/sign-in">Explore secure sign-in</Link>
                </div>
            </section>
            <div className="section shell account-recipe-grid">
                <RecipeExample recipeId="guest-account-and-saves">
                    <div className="data-status-card">
                        <h2>Your saved stays</h2>
                        <p>
                            Use one guest identity across a return visit and manage saved properties
                            here.
                        </p>
                        <GuestAccountControl
                            googleEnabled={isGoogleSignInEnabled()}
                            passkeyEnabled={isPartnerPasskeyPreviewEnabled()}
                            enabled={guestAuthIsConfigured}
                            initiallyOpen={
                                recipeGuestAuthShouldStartOpen || isPartnerPasskeyPreviewEnabled()
                            }
                            allowRecipeFixtureAnchor={recipeGuestAuthShouldStartOpen}
                            showUnavailableState
                            siteName={siteName}
                            suggestedVacationRentalSlug={vacationRentals[0]?.slug}
                            links={siteLinkContext}
                            collectionSlug={guestSavesCollectionSlug}
                        />
                    </div>
                </RecipeExample>
            </div>
        </main>
    );
}

export default accountRoute.renderPage(AccountBody);
