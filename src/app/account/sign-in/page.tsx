/** Phase 3B isolated auth recipe route: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 *
 * KIS-21298: exposure private — the sign-in surface renders for guests but
 * stays out of indexes (robots noindex) and never ships a share card.
 */
import Link from '@/components/site-link';
import { definePage, KismetPageExposure, KismetPageType } from '@kismet-tech/sdk';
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
import { getTrackerCollection } from '@/lib/kismet/data';

async function loadGuestSignInPageDefinition() {
    return definePage({
        type: KismetPageType.CUSTOM,
        exposure: KismetPageExposure.PRIVATE,
        canonicalUrl: `${canonicalSiteOrigin()}/account/sign-in`,
        title: 'Secure guest sign-in',
        data: { body: 'Sign in through secure, same-origin guest authentication routes.' },
    });
}

const guestSignInRoute = kismetPageRoutes.defineStaticPageRoute(loadGuestSignInPageDefinition);

export const generateMetadata = guestSignInRoute.generateMetadata;

async function GuestSignInBody() {
    const [siteLinkContext, guestSavesCollectionSlug] = await Promise.all([
        getSiteLinkContext(),
        getTrackerCollection(),
    ]);
    const recipeFixtureModeIsActive = isKismetRecipeFixtureMode();
    const guestAuthIsConfigured = isKismetGuestAuthConfigured() || recipeFixtureModeIsActive;
    const siteName = siteDefinition.name;
    return (
        <main id="main-content" className="section shell">
            <Link href="/account">Back to your account</Link>
            <RecipeExample recipeId="headless-guest-auth">
                <div className="data-status-card">
                    <h1>Private, site-owned sign in</h1>
                    <p>
                        Your browser talks to this site’s secure routes. Developer credentials and
                        guest tokens stay server-side.
                    </p>
                    <GuestAccountControl
                        googleEnabled={isGoogleSignInEnabled()}
                        passkeyEnabled={isPartnerPasskeyPreviewEnabled()}
                        enabled={guestAuthIsConfigured}
                        initiallyOpen={true}
                        allowRecipeFixtureAnchor={recipeFixtureModeIsActive}
                        siteName={siteName}
                        links={siteLinkContext}
                        collectionSlug={guestSavesCollectionSlug}
                    />
                </div>
            </RecipeExample>
        </main>
    );
}

export default guestSignInRoute.renderPage(GuestSignInBody);
