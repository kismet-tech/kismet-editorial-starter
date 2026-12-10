/**
 * This site's declared routes, as the Fixtures WL resolver asks for them (kismet-elements #925, KIS-18815).
 * Fixtures never builds an address; an undeclared page returns null and renders no link.
 * Reference: home-team-site src/lib/site-routes.ts (3052df0).
 */
// /contracts is browser-safe; the main entry pulls in node:fs.
import { buildHrefWithStaySelection } from '@kismet-tech/sdk/contracts';
import type { WlLinkStay, WlPageTarget } from '@kismet-tech/fixtures';

const SINGLETON_PAGE_HREFS: Partial<Record<WlPageTarget['pageType'], string>> = {
    HOMEPAGE: '/',
    COLLECTION: '/properties',
    GROUP_INDEX: '/groups',
    BLOG_INDEX: '/blog',
    FAQ: '/faq',
    ABOUT: '/about',
    CONTACT: '/contact',
    OWNER_LANDING: '/property-management',
};

// Reviews and rates have their own property sub-routes; policies render on the property page.
const PROPERTY_SUB_PAGE_ROUTES: Readonly<Record<string, string>> = {
    reviews: 'reviews',
    rates: 'rates',
};

export function resolveSiteHref(target: WlPageTarget, stay?: WlLinkStay): string | null {
    const entitySlug = target.entitySlug ? encodeURIComponent(target.entitySlug) : undefined;
    switch (target.pageType) {
        case 'PROPERTY': {
            if (!entitySlug) return null;
            // The SDK writes the stay under the canonical StayUrlParam keys.
            if (!target.subPage)
                return stay
                    ? buildHrefWithStaySelection(`/properties/${entitySlug}`, stay)
                    : `/properties/${entitySlug}`;
            const propertySubRoute = PROPERTY_SUB_PAGE_ROUTES[target.subPage];
            if (propertySubRoute) return `/properties/${entitySlug}/${propertySubRoute}`;
            return target.subPage.startsWith('policies/')
                ? `/properties/${entitySlug}#policies`
                : null;
        }
        case 'PROPERTY_GROUP':
            return entitySlug ? `/groups/${entitySlug}` : null;
        case 'BLOG_POST':
            return entitySlug ? `/blog/${entitySlug}` : null;
        default:
            return SINGLETON_PAGE_HREFS[target.pageType] ?? null;
    }
}
