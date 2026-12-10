import { buildConfiguredCheckoutUrl } from '@kismet-tech/sdk/contracts';

/**
 * Navigation only: the configured checkout route owns validation and authority.
 * @param {string} origin The current site's origin, never a query-supplied return URL.
 * @param {{slug: string, checkIn: string, checkOut: string, guests: number}} selection
 */
export function configuredCheckoutHref(origin, { slug, ...stay }) {
    return buildConfiguredCheckoutUrl({ origin, property: slug, ...stay });
}
