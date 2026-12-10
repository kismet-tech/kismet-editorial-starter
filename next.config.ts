import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import type { NextConfig } from 'next';
// Validates every setting before Next builds or serves anything (KIS-18849): one specific error per problem.

import { allowedDevelopmentOrigins } from './allowed-development-origins.mjs';
import { KISMET_STOREFRONT_ORIGIN } from './src/lib/kismet/checkout-drawer';

// The checkout drawer calls kismet.travel storefront routes on this origin. Proxy
// only those, as fallback rewrites: they apply after every route of this site, so
// a path the site serves itself (e.g. /api/collection/[collection]/groups) is
// never shadowed. Same list as home-team-site and humming-host-site.
process.env.KISMET_DATA_MODE ??= 'test';
const deploymentHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
process.env.NEXT_PUBLIC_SITE_URL ??= deploymentHost ? 'https://' + deploymentHost : 'http://localhost:3000';

const kismetCheckoutDrawerProxiedPaths = [
    '/api/vr-reservations/:path*',
    '/api/booking-attempts/identify',
    '/api/identity/resolve',
    '/api/infrastructure/vacation-rentals/:vacationRentalSlug/payment-provider',
    '/api/collection/:path*',
];

// A loopback recipe/fixture API serves sample homes kismet.travel does not know;
// proxying there only yields 404s, so those runs keep no drawer proxies.
const kismetApiIsLoopback = (() => {
    try {
        return ['localhost', '127.0.0.1', '[::1]'].includes(
            new URL(process.env.KISMET_API_BASE_URL ?? '').hostname
        );
    } catch {
        return false;
    }
})();

const packageRequire = createRequire(resolve(process.cwd(), 'package.json'));
const fixturesManifest = packageRequire(
    resolve(dirname(packageRequire.resolve('@kismet-tech/fixtures')), '../package.json')
);
const nextConfig: NextConfig = {
    env: {
        KISMET_DATA_MODE: process.env.KISMET_DATA_MODE,
        NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    },
    compiler: {
        define: {
            KISMET_FIXTURE_WINDOW_SUPPORT:
                fixturesManifest.kismetCapabilities?.calendarWindows === 1,
        },
    },
    allowedDevOrigins: allowedDevelopmentOrigins(process.env),
    turbopack: {
        root: process.cwd(),
    },
    webpack(clientOrServerConfig, { isServer }) {
        // KIS-21552: the SDK main entry (@kismet-tech/sdk) carries the browser-safe
        // guest-journey tool registrar (registerGuestJourneyActions, SDK #494), but the
        // same entry module also statically imports fs/path for its CLI static-export
        // checker. Client code mounting the journey tools therefore needs the standard
        // isomorphic-package fallback: client bundles resolve fs/path to an empty module
        // (that checker code never runs in a browser); server builds are untouched.
        if (!isServer) {
            clientOrServerConfig.resolve.fallback = {
                ...clientOrServerConfig.resolve.fallback,
                fs: false,
                path: false,
            };
        }
        return clientOrServerConfig;
    },
    async rewrites() {
        // Markdown twins must resolve at <canonical>.md (site/markdown-twin),
        // before route matching, so /properties/<slug>.md is not eaten by the
        // [slug] page route. The rewritten path segments carry the page route to
        // the twin handler (a destination query does not survive the rewrite).
        // The real /connectors/muse.md route is excluded by naming the sections
        // that declare twins.
        const markdownTwinRewrites = [
            { source: '/index.md', destination: '/markdown-twin/index.md' },
            { source: '/:markdownPage.md', destination: '/markdown-twin/:markdownPage.md' },
            {
                source: '/:markdownSection(properties|groups|blog|stays|about|contact|faq|account|property-management)/:markdownSlug.md',
                destination: '/markdown-twin/:markdownSection/:markdownSlug.md',
            },
        ];
        return {
            beforeFiles: markdownTwinRewrites,
            afterFiles: [],
            fallback: kismetApiIsLoopback
                ? []
                : kismetCheckoutDrawerProxiedPaths.map((proxiedPath) => ({
                      source: proxiedPath,
                      destination: `${KISMET_STOREFRONT_ORIGIN}${proxiedPath}`,
                  })),
        };
    },
};

export default nextConfig;
