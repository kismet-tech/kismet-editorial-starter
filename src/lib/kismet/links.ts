/**
 * The site's declared page addresses (KIS-18819): every entity link — cards,
 * groups, stories, Reserve — resolves through this ONE link context, loaded
 * from `client.whiteLabelRoutes.linkContext({ host })` and cached per request.
 */
import 'server-only';

import { cache } from 'react';
import { resolveEntityHref, type LinkableEntity, type WlLinkContext } from '@kismet-tech/sdk/links';
import { KISMET_TEST_SITE_HOST } from '@kismet-tech/sdk/testing';
import { isKismetRecipeFixtureMode } from './auth';
import { dataMode, getDataClient } from './data';
import { canonicalSiteOrigin } from './site-origin';

/** Test data (and the recipe harness's local fixture API) answer for the SDK's sample host; a live site uses its own host. */
function siteLinkHost(): string {
    return dataMode === 'live' && !isKismetRecipeFixtureMode()
        ? new URL(canonicalSiteOrigin()).host
        : KISMET_TEST_SITE_HOST;
}

/** One routes walk per request, shared by every page section and composite. */
export const getSiteLinkContext = cache(async (): Promise<WlLinkContext> => {
    const dataClient = await getDataClient();
    return dataClient.whiteLabelRoutes.linkContext({ host: siteLinkHost() });
});

/** The entity's declared page on this site (host-relative), or null when the site declares none. */
export async function siteEntityHref(entity: LinkableEntity): Promise<string | null> {
    return resolveEntityHref({ entity }, { links: await getSiteLinkContext() });
}
