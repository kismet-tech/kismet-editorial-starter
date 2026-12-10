/**
 * The ONE site-config origin for every self-referential URL (canonical page
 * URLs, llms.txt links, sitemap entries, robots.txt sitemap). A served URL must
 * always name the site's canonical host, never a placeholder host that agents
 * and crawlers cannot follow (site/placeholder-host).
 *
 * Resolution: NEXT_PUBLIC_SITE_URL when configured; otherwise the demo origin
 * from the site config in development and demo shapes. A stated production
 * deployment without NEXT_PUBLIC_SITE_URL fails loudly instead of serving
 * placeholder or invented URLs.
 */
import 'server-only';
import { resolveKismetEnvironment } from '@kismet-tech/sdk';
import { env } from '@/env';
import { siteConfig } from '@/lib/site';

export class SiteOriginConfigurationError extends Error {
    readonly code = 'SITE_ORIGIN_CONFIGURATION_ERROR';

    constructor(message: string) {
        super(message);
        this.name = 'SiteOriginConfigurationError';
    }
}

/** The SDK decides production from the host (KISMET_ENVIRONMENT, VERCEL_ENV, ... NODE_ENV) — KIS-18847/KIS-18849. */
function isStatedProductionDeployment(): boolean {
    return resolveKismetEnvironment() === 'production';
}

export function canonicalSiteOrigin(): string {
    const configuredSiteOrigin = env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '');
    if (configuredSiteOrigin) return configuredSiteOrigin;
    if (isStatedProductionDeployment()) {
        throw new SiteOriginConfigurationError(
            'NEXT_PUBLIC_SITE_URL is required in production: canonical URLs, llms.txt and the sitemap must reference the deployed real host.'
        );
    }
    return siteConfig.demoOrigin;
}
