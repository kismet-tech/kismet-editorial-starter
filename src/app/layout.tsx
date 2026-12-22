import { fateLink } from "@/lib/site-fate";
import { GuestReturnBoundary } from '@/components/guest-return-boundary';
// Reference: Kismet-SDK/docs/evaluation/decisions.md (D27).
import Script from 'next/script';
import { AgentEntryRow } from '@/agent-components';
import { agentEntry } from '@/lib/agent-site';
import { SiteFooter, SiteHeader } from '@/components/site-shell';
import { starterTheme } from '@/themes/active';
import { SiteLinkResolver } from '@/components/fixtures/site-link-resolver';
import {
    kismetCheckoutAuthorityMode,
    kismetInlineCheckoutEnabled,
    showSampleDataNotice,
} from '@/lib/kismet/config';
import { InlineCheckoutProvider } from '@/components/checkout-drawer-runtime';
import { KISMET_CHECKOUT_DRAWER_BUNDLE_BASE } from '@/lib/kismet/checkout-drawer';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import { SampleDataNotice } from '@/components/sample-data-notice';
import { GuestSavesBridge } from '@/components/guest-saves/guest-saves-bridge';
import { GuestJourneyToolsBridge } from '@/components/journey/guest-journey-tools-bridge';
import { isKismetGuestAuthConfigured } from '@/lib/kismet/auth';

import { getTrackerCollection } from '@/lib/kismet/data';
import { getSiteLinkContext } from '@/lib/kismet/links';
import '@kismet-tech/fixtures/styles.css';
import './globals.css';


// KIS-21298: the root layout carries no partial metadata — every page's
// definition-built set (generateMetadata) is the complete title/canonical/
// share-card surface, and Next replaces rather than merges layout openGraph.

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const fate = await fateLink();
    const kismetTrackerCollection = await getTrackerCollection();
    // KIS-18819: the site's declared routes, loaded once per request, answer every Fixtures link.
    const siteLinkContext = await getSiteLinkContext();
    return (
        <html lang="en"><head>{fate && <link {...fate} />}<link rel="mcp-server" href="/.well-known/mcp.json" /></head>
            <body
                className={`kismet-scope  ${starterTheme?.bodyClassName ?? ''}`}
            >
                {kismetInlineCheckoutEnabled ? (
                    // The checkout drawer lazy-loads its bundle from bundleBase on Reserve.
                    <Script id="kismet-checkout-drawer-bundle-base" strategy="beforeInteractive">
                        {`window.Kismet = Object.assign(window.Kismet || {}, { bundleBase: ${JSON.stringify(KISMET_CHECKOUT_DRAWER_BUNDLE_BASE)} });`}
                    </Script>
                ) : null}
                <a className="skip-link" href="#main-content">
                    Skip to content
                </a>
                {showSampleDataNotice && !starterTheme ? <SampleDataNotice /> : null}
                <SiteHeader />
                {/* Every Fixtures link asks this site's resolver (kismet-elements #925). */}
                <SiteLinkResolver links={siteLinkContext}>
                    <InlineCheckoutProvider enabled={kismetInlineCheckoutEnabled}>
                        {children}
                    </InlineCheckoutProvider>
                </SiteLinkResolver>
                <SiteFooter />
                {!starterTheme && <AgentFooter />}
                <GuestReturnBoundary>
                {/* KIS-20211: a signed-in Fixtures heart is a guest save (one store, window.KismetGuestAccount). */}
                {kismetTrackerCollection && isKismetGuestAuthConfigured() ? (
                    <GuestSavesBridge collectionSlug={kismetTrackerCollection} />
                ) : null}
                {/* KIS-21552: the guest-journey WebMCP tools register once here, so every page exposes them for its state. */}
                <GuestJourneyToolsBridge
                    checkoutOrigin={canonicalSiteOrigin()}
                    checkoutMode={kismetCheckoutAuthorityMode()}
                    collectionSlug={kismetTrackerCollection}
                />
                {kismetTrackerCollection ? (
                    <Script
                        src={`https://kismet.travel/k.js?c=${encodeURIComponent(kismetTrackerCollection)}`}
                        strategy="afterInteractive"
                        data-kismet-tracking="required"
                    />
                ) : null}
                </GuestReturnBoundary>
            </body>
        </html>
    );
}

async function AgentFooter() {
    const entry = await agentEntry();
    return entry ? <AgentEntryRow entry={entry} /> : null;
}
