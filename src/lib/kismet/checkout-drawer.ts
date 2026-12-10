/**
 * Kismet's checkout drawer (Elements `checkout-panel`): Reserve opens Kismet
 * Checkout over the page — live quote, guest form, the host's own card form
 * and the reservation — instead of navigating away. Same wiring as the
 * production Next.js sites (home-team-site 0d9de3d, humming-host-site
 * docs/handoff-checkout-and-sdk-upgrade.md), lifted into the starter.
 *
 * The drawer lazy-loads `${window.Kismet.bundleBase}/checkout-panel-bundle.js`
 * on Reserve; WordPress sites get bundleBase from the plugin, this site sets it.
 */
export const KISMET_CHECKOUT_DRAWER_BUNDLE_BASE = 'https://kismet.travel/dropins/beta';

/** The kismet.travel storefront that answers the drawer's quote, payment and booking calls. */
export const KISMET_STOREFRONT_ORIGIN = 'https://kismet.travel';
