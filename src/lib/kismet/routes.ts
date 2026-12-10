/**
 * The ONE Kismet page-route factory for this site (KIS-21298): every page
 * file creates its route here-bound pair —
 *
 *   const homeRoute = kismetPageRoutes.defineStaticPageRoute(loadHomePageDefinition);
 *   export const generateMetadata = homeRoute.generateMetadata;
 *   export default homeRoute.renderPage(HomeBody);
 *
 * — so a route can never ship metadata and body from different definitions.
 * The site definition is awaited once at module scope (its name is manager
 * owned, via getManager); the SDK freezes it at defineSite and wraps every
 * loader in React cache(), so generateMetadata and the rendered body hit the
 * loader exactly once per request.
 * Reference: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 */
import { createKismetNextPageRoutes } from '@kismet-tech/sdk/next/server';
import { getKismetSiteDefinition } from '@/lib/site';

const kismetSite = await getKismetSiteDefinition();

export const kismetPageRoutes = createKismetNextPageRoutes(kismetSite);

export { kismetSite as siteDefinition };
