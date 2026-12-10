/**
 * Non-data site settings; the brand name comes from the collection (getManager). Kismet-ubo8ij.14
 *
 * The Kismet site definition (KIS-21298): ONE defineSite input feeds the SDK
 * page routes and every share card. The origin comes from NEXT_PUBLIC_SITE_URL
 * (via canonicalSiteOrigin's production guard); the site name stays manager
 * owned, read through getManager() exactly once per process. defaultShareImage
 * is the Open Graph / Twitter card fallback for pages without their own share
 * image (KIS-21293).
 */
import { defineSite, type KismetSiteDefinition } from '@kismet-tech/sdk';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import { getManager } from '@/lib/kismet/data';
import { buildKismetPageDefinitions } from '@/lib/kismet/page-definitions';

export const siteConfig = {
    /**
     * The canonical demo origin this starter references itself by in canonical
     * URLs, llms.txt and the sitemap when NEXT_PUBLIC_SITE_URL is not configured.
     * Served URLs must never name a placeholder host agents cannot follow
     * (site/placeholder-host); this reserved demo host is always followable.
     */
    demoOrigin: 'https://demo.example',
    location: 'The Oregon Coast',
    phone: '(000) 000-0000',
    email: 'hello@demo.example',
} as const;

async function buildKismetSiteDefinition(): Promise<KismetSiteDefinition> {
    const [manager, siteOrigin] = await Promise.all([
        getManager(),
        Promise.resolve(canonicalSiteOrigin()),
    ]);
    return defineSite({
        name: manager.name,
        origin: siteOrigin,
        defaultShareImage: {
            url: new URL('/og/default.jpg', siteOrigin).toString(),
            width: 1200,
            height: 630,
            alt: `${manager.name} — vacation rentals`,
        },
        collectionSlug: process.env.KISMET_COLLECTION,
        pages: await buildKismetPageDefinitions(),
    });
}

// Evaluated once per process (module scope): generateMetadata and the rendered
// page must never disagree about the site, and the manager read must not run
// per request. The SDK freezes the definition at defineSite.
let kismetSiteDefinitionPromise: Promise<KismetSiteDefinition> | undefined;

/** The site definition promise; module-level `await getKismetSiteDefinition()` binds it once. */
export function getKismetSiteDefinition(): Promise<KismetSiteDefinition> {
    kismetSiteDefinitionPromise ??= buildKismetSiteDefinition();
    return kismetSiteDefinitionPromise;
}
