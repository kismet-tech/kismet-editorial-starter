'use client';

/**
 * Supplies this site's route resolver to every Fixtures composite below it (kismet-elements #925, KIS-18815).
 * KIS-18819: entity and singleton pages resolve from the site's declared white-label routes
 * (`links`, loaded server-side by getSiteLinkContext); policy sub-pages keep this site's own
 * `#policies` section (resolveSiteHref), since policies render on the property page here.
 * Reference: home-team-site src/components/fixtures/site-link-resolver.tsx (3052df0).
 */
import { useMemo, type ReactNode } from 'react';
import {
    createLinkContextResolver,
    WlLinkResolverProvider,
    type WlLinkContext,
    type WlResolveHref,
} from '@kismet-tech/fixtures';
import { resolveSiteHref } from '@/lib/site-routes';

export function SiteLinkResolver({
    links,
    children,
}: {
    readonly links: WlLinkContext;
    readonly children: ReactNode;
}) {
    const resolveHref = useMemo<WlResolveHref>(() => {
        const resolveDeclaredHref = createLinkContextResolver(links);
        return (target, stay) =>
            target.subPage?.startsWith('policies/')
                ? resolveSiteHref(target, stay)
                : resolveDeclaredHref(target, stay);
    }, [links]);
    return <WlLinkResolverProvider resolveHref={resolveHref}>{children}</WlLinkResolverProvider>;
}
