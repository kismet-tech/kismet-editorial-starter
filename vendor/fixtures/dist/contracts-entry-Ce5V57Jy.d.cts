import { t as GuestCheckoutInitialView, h as GuestCheckoutAdapter, k as GuestCheckoutCardFrameConfig, j as GuestCheckoutBrand, o as GuestCheckoutEmit, x as GuestCheckoutPageState, D as GuestCheckoutProcessorRailComponent, B as BookableProductCardData, H as GuestCheckoutProperty, c as BookableProductDetailData, a5 as VacationRentalCardData, e as BookableProductManagerData, a6 as VacationRentalDetailData, _ as PrivateCheckoutDetails, a2 as PrivateCheckoutStay, a0 as PrivateCheckoutQuote, a1 as PrivateCheckoutStatus } from './command-_M4cJCSW.cjs';
import * as react_jsx_runtime from 'react/jsx-runtime';
import React__default, { ReactNode, CSSProperties, ComponentType } from 'react';

type WlPageType = 'COLLECTION' | 'PROPERTY' | 'HOMEPAGE' | 'GROUP_INDEX' | 'PROPERTY_GROUP' | 'BLOG_INDEX' | 'BLOG_POST' | 'FAQ' | 'ABOUT' | 'CONTACT' | 'OWNER_LANDING' | 'CUSTOM';
type WlSubPage = 'reviews' | 'rates' | `policies/${string}`;
/** A property policy page, `policies/{type lowercased}` (KIS-17181); the type must match /^[a-z0-9-]+$/. */
type WlPolicySubPage = Extract<WlSubPage, `policies/${string}`>;
interface WlPageTarget {
    pageType: WlPageType;
    entitySlug?: string;
    subPage?: WlSubPage;
}
interface WlLinkContext {
    propertyServingUrls: Record<string, string>;
    groupServingUrls: Record<string, string>;
    blogPostServingUrls: Record<string, string>;
    /** Singletons by pageType, plus 'CUSTOM:{slug}'. */
    pageServingUrls: Record<string, string>;
    draftMode?: boolean;
    /** /g/{slug} fallback for groups; off by default. */
    hostServesGroupConvention?: boolean;
    /** This host (e.g. 'lemallet.com'): a declared URL on another host is never linked. */
    readonly host?: string;
}
interface WlLinkStay {
    checkIn?: string;
    checkOut?: string;
    guests?: number;
}
/** Interim mirror of the SDK's resolveWlPageHref: declared routes only, returned as declared, else null. */
declare function resolveWlPageHref(target: WlPageTarget, links: WlLinkContext): string | null;
/** The host's resolver: a declared address, or null to omit the link. */
type WlResolveHref = (target: WlPageTarget, stay?: WlLinkStay) => string | null;
/** Props every composite accepts; either one feeds the resolver context. */
interface WlLinkResolutionProps {
    /** Client-side resolver. Wins over `links`. */
    readonly resolveHref?: WlResolveHref;
    /** The SDK's WlLinkContext (`client.whiteLabelRoutes.linkContext({ host })`). Serializable. */
    readonly links?: WlLinkContext;
}
/** With no host resolver there are no declared routes, so no links render. */
declare const resolveNoDeclaredLinks: WlResolveHref;
/** The default resolver over a WlLinkContext; the stay rides on a PROPERTY page link. */
declare function createLinkContextResolver(links: WlLinkContext): WlResolveHref;
/** Reserve = the property's page with the stay, landing on its booking section. */
declare function resolveReserveHref(resolveHref: WlResolveHref, productSlug: string, stay: WlLinkStay): string | null;
/** Share = the absolute form of the property's canonical page (no visitor stay). */
declare function resolveShareHref(resolveHref: WlResolveHref, productSlug: string, origin: string): string | null;
/** The resolver for this subtree. */
declare function useResolveHref(): WlResolveHref;
/**
 * Feeds the resolver to Fixtures AND to the Elements it composes (via UrlConfig's
 * hostResolveHref), so no Elements fallback can synthesize a link inside a composite.
 * With neither prop, the parent resolver (or the no-links default) is inherited.
 */
declare function WlLinkResolverProvider({ resolveHref, links, children }: WlLinkResolutionProps & {
    readonly children: ReactNode;
}): react_jsx_runtime.JSX.Element;

/** Natural-language search: hits, results and the search bar props. (split of contracts.ts, KIS-18884 F1.) */

interface BookableProductSearchHitData {
    readonly resourceType: "bookable_product_search_hit";
    readonly type: "vacation_rental";
    readonly product: {
        readonly slug: string;
        readonly name: string;
        readonly heroImageUrl: string | null;
        readonly servingUrl: string | null;
        readonly maxGuests: number | null;
        readonly bedrooms: number | null;
    };
    readonly score: number;
    readonly reason: string;
    readonly verifiedFeatures: readonly string[];
    readonly typeMatch: boolean;
    readonly matched: boolean | null;
    readonly evidence: {
        readonly photoUrl: string | null;
        readonly text: string;
        readonly [key: string]: unknown;
    } | null;
}
interface BookableProductSearchResultData {
    readonly ok: true;
    readonly query: string;
    readonly pool: number;
    readonly matchedCount: number | null;
    readonly ranked: readonly BookableProductSearchHitData[];
}
interface NaturalLanguageSearchRequest {
    readonly query: string;
    readonly topK?: number;
}
type NaturalLanguageSearchFunction = (request: NaturalLanguageSearchRequest) => Promise<BookableProductSearchResultData>;
interface NaturalLanguageSearchBaseProps extends WlLinkResolutionProps {
    readonly collection: string;
    /** Pass `client.bookableProduct.search`; credentials remain in the SDK. */
    readonly search: NaturalLanguageSearchFunction;
    /** Base containing the public parse/transcribe routes. */
    readonly parseApiBase?: string;
    readonly placeholder?: string;
    readonly topK?: number;
    readonly resultsWaitMs?: number;
    readonly voice?: boolean;
    readonly className?: string;
}
interface NaturalLanguageSearchBarProps extends NaturalLanguageSearchBaseProps {
    readonly locations?: ReadonlyArray<{
        readonly id: string;
        readonly label: string;
        readonly match?: readonly string[];
    }>;
    readonly showViewToggle?: boolean;
    readonly showSaved?: boolean;
    readonly placement?: "floating" | "inline";
}
interface NaturalLanguageSearchTriggerProps extends NaturalLanguageSearchBaseProps {
    readonly label?: string;
    readonly placement?: "bottom-left" | "bottom-center";
}

/**
 * Canonical Property data graph — single source of truth for all Element
 * contracts. Every element that consumes property data imports from here
 * instead of defining its own local copy.
 *
 * Supersedes the per-contract VRMProperty definitions that previously lived
 * in PropertyCard.contract.ts, PropertySheet.contract.ts, and
 * PropertyDetail.contract.ts.
 */
/** Address shape shared across all property-bearing elements. */
interface PropertyAddress {
    locality?: string | null;
    region?: string | null;
    country?: string | null;
    full?: string;
}
/** Geo coordinates. */
interface PropertyGeo {
    latitude: number;
    longitude: number;
}
/**
 * Badge click-routing classification (Kismet-tvg4mv), single-sourced here (Principle 0):
 * the two values live in this one const and both the `CardBadge.kind` type and the Zod
 * `z.enum(BADGE_KIND)` in property-detail-seed.schema.ts derive from it.
 */
declare const BADGE_KIND: readonly ["tag", "enum"];
type BadgeKind = (typeof BADGE_KIND)[number];
/** A badge chip shown on property cards. */
interface CardBadge {
    iconKey: string;
    label: string;
    value?: string;
    icon?: string;
    /**
     * Server-authored badge classification (Kismet-tvg4mv). Infra curates + orders card
     * badges as the single source of truth and stamps each with `kind`: `'tag'` = a raw-tag
     * chip that routes through the tag facet, `'enum'` = a closed propertyType/amenity chip
     * that routes through `toggleType`. Optional in the type: infra always emits it on every
     * card endpoint (deploy order infra→travel→elements), so the client reads the flag verbatim
     * (`isRawTagBadge`) and does ZERO badge computation — but it stays optional so a consumer
     * that passes cardBadges through verbatim (e.g. kismet.travel's render lib) isn't forced to
     * reconstruct it, and legacy/other payloads without `kind` still parse (they route as enum).
     */
    kind?: BadgeKind;
}
/** KIS-20902: current-stay view state; an unknown stay never becomes an undated price. */
type CardStayAvailability = {
    readonly status: 'available';
    readonly nightlyPrice?: {
        readonly amountMinor: number;
        readonly currency: string;
    };
} | {
    readonly status: 'unavailable';
} | {
    readonly status: 'unknown';
} | {
    readonly status: 'loading';
};
/**
 * VRMProperty — canonical superset of all property shapes used by elements.
 *
 * Merges fields from PropertyCard.contract.ts (VRMProperty),
 * PropertySheet.contract.ts (VRMPropertyRaw), and
 * PropertyDetail.contract.ts (PropertyDetailProps).
 */
interface VRMProperty {
    id: string;
    slug: string;
    name?: string;
    displayName?: string;
    propertyType?: string | null;
    bedrooms?: number | null;
    totalBeds?: number | null;
    bathrooms?: number | null;
    maxGuests?: number | null;
    heroImageUrl?: string | null;
    cardImages?: Array<string | {
        url?: string;
        imageUrl?: string;
    }> | null;
    /** #54 vary-picture v1: NL evidence photo — see PropertyCard.contract.ts. */
    nlEvidenceImage?: string | null;
    tagline?: string | null;
    shortSummary?: string | null;
    longDescription?: string | null;
    hostNotes?: string | null;
    uniqueSellingPoints?: string[];
    neighborhoodInfo?: string | null;
    anchorPrice?: number | null;
    anchorCurrency?: string | null;
    defaultNightlyPrice?: number;
    displayPrice?: number;
    address?: PropertyAddress | null;
    geo?: PropertyGeo | null;
    latitude?: number | null;
    longitude?: number | null;
    topAmenities?: string[];
    tags?: string[];
    /** Curated-group slugs this property belongs to (folded on at render time from the
     *  fetched collection groups) — drives the `?group=` filter predicate. */
    groups?: string[];
    petsAllowed?: boolean;
    cardBadges?: CardBadge[];
    servingUrl?: string | null;
    /** The host-relative address this property's page ACTUALLY lives at, declared by the
     *  host and stamped on by the render route (bd Kismet-tjs95c). E.g. '/room/jackson/'.
     *
     *  Distinct from `servingUrl`, which is the globally-primary absolute URL and can point
     *  at a DIFFERENT host than the one being rendered. This is scoped to the requesting
     *  host, so it is the only value safe to use for on-site navigation.
     *
     *  Absent for every host that has not declared its addresses, and for every elements
     *  generation before the render route learned to attach it — in both cases the link
     *  builders fall back to synthesizing `{allPropertiesUrl}/{slug}/` exactly as before. */
    hostPath?: string | null;
    bookingUrl?: string | null;
    bookingVendor?: string;
    checkInTime?: string;
    checkOutTime?: string;
    virtualTourUrl?: string;
    avgRating?: number;
    reviewCount?: number;
    nearbyAttractions?: NearbyAttraction[];
    [key: string]: unknown;
}
interface NearbyAttraction {
    name: string;
    type?: string;
    distanceValue?: number;
    distanceUnit?: string;
    description?: string;
    rating?: number;
}
/**
 * VRMPropertyRaw — API-level property shape with relaxed typing.
 *
 * Used by data-loader.ts and PropertySheet where the catch-all
 * `[key: string]: unknown` index signature is required for
 * unprocessed API responses.
 */
interface VRMPropertyRaw extends VRMProperty {
}
/** A single day in the rate calendar, with availability + pricing. */
interface VRRateDay {
    day: number;
    rate: number | null;
    available: boolean;
    checkInAllowed: boolean;
    checkOutAllowed: boolean;
    minStay?: number;
    maxStay?: number;
    /**
     * KIS-24377: the night has a sellable rate (above 0), when the source knows it apart from `rate` (the Fixtures
     * adapter blanks `rate` for mixed currencies). Absent = read it from `rate`, as infra calendarFromMonths does.
     */
    priced?: boolean;
}
/** A calendar month containing daily rate + availability rows. */
interface VRRateMonth {
    year: number;
    /** 0-indexed (0 = January, 11 = December) */
    month: number;
    days: VRRateDay[];
}
/** Summary statistics for a rate calendar response. */
interface VRRateSummary {
    minRate: number;
    maxRate: number;
    currency: string;
    cleaningFee: number | null;
    petFee: number | null;
    taxRate: number | null;
    minStay: number | null;
    availabilityPct: number;
    taxRulesJson?: unknown | null;
    additionalFeesJson?: unknown | null;
}
/**
 * The full rate calendar payload — the data the RateCalendar element
 * consumes. Mirrors the infrastructure API response shape.
 * Moved here so other consumers (PropertySheet data hook,
 * future booking flows) can import without depending on RateCalendar.
 */
interface VRRateCalendar {
    property?: {
        id: string;
        slug: string;
        name: string;
    };
    summary?: VRRateSummary;
    months: VRRateMonth[];
    fetchedAt?: string;
}

interface CheckoutTotal {
    currency: string;
    grandTotalCents: number;
    accommodationCents: number;
    cleaningFeeCents: number;
    otherFeesCents: number;
    taxTotalCents: number;
}

/** A stay's all-in total; the itemized fields are present only when the source itemizes. */
type StayTotal = Pick<CheckoutTotal, 'currency' | 'grandTotalCents'> & Partial<Omit<CheckoutTotal, 'currency' | 'grandTotalCents'>>;
interface StorefrontLoaders {
    /** Standalone hosts hand a validated selection to their configured checkout. */
    readonly onReserve?: (selection: {
        slug: string;
        checkIn: string;
        checkOut: string;
        guests: number;
    }) => void;
    readonly loadRateCalendar?: (slug: string, options: {
        signal: AbortSignal;
    }) => Promise<VRRateCalendar | null>;
    readonly loadStayTotal?: (slug: string, options: {
        checkIn: string;
        checkOut: string;
        guests: number;
        signal: AbortSignal;
    }) => Promise<StayTotal | null>;
    /** The stay's fee-inclusive nightly price, replacing collection availability (.claude/SOP/BOOKING-RAIL-PRICING.md). */
    readonly loadStayPrice?: (slug: string, options: {
        checkIn: string;
        checkOut: string;
        guests: number;
        signal: AbortSignal;
    }) => Promise<CardStayAvailability>;
}

/**
 * PropertySheet's booking surface — the ONE checkout seam of the quick view
 * (KIS-17934 review round 1). The Book-now funnel event, the CHECKOUT_OFF
 * handling, and the inline checkout-panel mount all live HERE, in a module the
 * public fixtures kit never imports. PropertySheet receives this surface
 * through its `renderBookingStage` prop (dependency inversion): the WordPress
 * entries pass `PropertySheetBookingStage`, so the plugin keeps the exact
 * reserve flow it has always had, while a host that omits the prop gets the
 * discovery-safe quick view — calendar, guests and indicative price, with no
 * booking affordance and no checkout code in its bundle at all.
 *
 * OPEN FACE ONLY: the sheet renders this component in place of its body when
 * the guest reserves (bookingStageOpen). The availability/dates gates run
 * BEFORE this mounts (the sheet keeps the guest in place); checkout-off renders
 * the explainer here with a Back affordance instead of a dead checkout.
 */
interface PropertySheetBookingStageInput {
    /** Standalone hosts hand off to their configured checkout instead of mounting a plugin bundle. */
    onReserve?: StorefrontLoaders['onReserve'];
    property: VRMPropertyRaw;
    slug: string;
    collectionSlug: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    currency: string;
    /** Staging collections preview rates: the checkout opens WITHOUT the funnel event. */
    previewRatesOnly: boolean;
    stayTotal: number;
    nightCount: number;
    /** Hero/carousel first image, forwarded to the checkout panel. */
    previewImages: string[];
    /** Back to the sheet (the panel's own Back button, or checkout-off). */
    onBack: () => void;
    bookingStyle: CSSProperties;
    /**
     * KIS-23602: the sheet's own share, save and close. A stage that replaces the sheet body
     * (and with it the buttons on the photo) must offer them again. `share` is null when the
     * home has no page to share. Optional: a host that builds this input by hand may omit it.
     */
    sheetActions?: PropertySheetStageActions;
}
interface PropertySheetStageActions {
    close: () => void;
    share: (() => void) | null;
    toggleFavorite: () => void;
    isFavorite: boolean;
    /**
     * Hold the sheet open (true) or release it (false). For the short time a charge is in flight, so the
     * phone drawer cannot be dragged away before the guest sees the result. The sheet releases it by itself
     * when the stage closes.
     */
    lockDismissal: (locked: boolean) => void;
}

/**
 * How a site changes the LOOK of GuestCheckout (Linear KIS-23602, "Build
 * order" step 2), without touching a rule of `guest-checkout@1` (Kismet-SDK
 * `packages/sdk/src/contracts/catalog/guest-checkout.contract.ts`).
 *
 * Three ways, weakest to strongest:
 * 1. Site CSS tokens (`--kg-*`): the Fixture reads the site's own tokens.
 * 2. The `appearance` prop below: typed values, checked here. A bad value is
 *    dropped, never written into a style.
 * 3. The SDK contract and audit: a site that builds its own markup runs
 *    `auditGuestCheckoutHtml` to prove the checkout still follows the rules.
 *
 * Nothing here can change a price, a state, the card frame or the merchant
 * line. Those are the contract; this file is only paint and spacing.
 */

/** Where the checkout is placed. The root carries it on `data-kismet-guest-checkout`. */
type GuestCheckoutPlacement = "page" | "sheet";
/** Page placement only: the reservation card beside the form, or above it. A sheet is always stacked. */
type GuestCheckoutLayout = "split" | "stacked";
interface GuestCheckoutAppearance {
    /** Hex colours, `#rgb` or `#rrggbb`. */
    accentColor?: string;
    accentInkColor?: string;
    surfaceColor?: string;
    paperColor?: string;
    inkColor?: string;
    mutedColor?: string;
    lineColor?: string;
    /** 0 to 32. */
    cardRadiusPx?: number;
    /** 0 to 24. Inputs and the pay button. */
    controlRadiusPx?: number;
    headingFont?: "sans" | "serif";
    /**
     * The brand's own fonts, as CSS font-family values, for example `"Canela", Georgia, serif`.
     * The site loads the font files. `headingFontFamily` wins over `headingFont`.
     */
    headingFontFamily?: string;
    bodyFontFamily?: string;
    density?: "comfortable" | "compact";
}
/** Wording a site may change. Prices, state messages and the merchant line are not here on purpose. */
interface GuestCheckoutLabels {
    heading: string;
    confirmedHeading: string;
    guestDetailsHeading: string;
    paymentHeading: string;
    /** Above the rate plan list. Today's checkout lets a site reword it (MVR: "How do you want to pay?"). */
    ratePlanHeading: string;
}
declare const DEFAULT_GUEST_CHECKOUT_LABELS: GuestCheckoutLabels;

interface GuestCheckoutProps {
    initialView: GuestCheckoutInitialView;
    adapter: GuestCheckoutAdapter;
    cardFrame: GuestCheckoutCardFrameConfig;
    brand: GuestCheckoutBrand;
    /** Overrides the built-in live k.js bridge. A custom emitter receives events in all modes. */
    emit?: GuestCheckoutEmit;
    /** KIS-23602: where the checkout sits. "sheet" is the quick view sheet: one column, the pay bar stays in view. */
    placement?: GuestCheckoutPlacement;
    /** KIS-23602: page placement only. "split" puts the reservation card beside the form; "stacked" puts it above. */
    layout?: GuestCheckoutLayout;
    /** KIS-23602: the site's look. Paint and spacing only; it cannot change a rule of guest-checkout@1. */
    appearance?: GuestCheckoutAppearance;
    /** KIS-23602: headings a site may reword. */
    labels?: Partial<GuestCheckoutLabels>;
    /** KIS-23602: tells the host each page state ("processing", "confirmed", ...), so a sheet can lock its close while a payment runs. */
    onPageStateChange?: (pageState: GuestCheckoutPageState) => void;
    /**
     * The Stripe, Kismet Pay and GuestyPay forms: `GuestCheckoutProcessorRail` from
     * `@kismet-tech/fixtures/guest-checkout-processor-rails`. Needed only when a quote names one of those rails.
     */
    processorRail?: GuestCheckoutProcessorRailComponent;
}
declare function GuestCheckout({ initialView, adapter, cardFrame, brand, emit, placement, layout, appearance, labels, onPageStateChange, processorRail }: GuestCheckoutProps): react_jsx_runtime.JSX.Element;

/** What a host gives the results to book in the sheet: everything `GuestCheckout` needs but the home and the stay. */
type QuickViewGuestCheckoutOptions = Pick<GuestCheckoutProps, "adapter" | "cardFrame" | "brand" | "emit" | "appearance" | "labels" | "processorRail">;
/** The home for the reservation card, from the catalog card the sheet shows. Absent facts stay absent. */
declare function guestCheckoutPropertyFromProductCard(productCard: BookableProductCardData, previewImageUrl?: string): GuestCheckoutProperty;
interface QuickViewGuestCheckoutStageProps {
    stageInput: PropertySheetBookingStageInput;
    productCard: BookableProductCardData;
    guestCheckout: QuickViewGuestCheckoutOptions;
}
declare function QuickViewGuestCheckoutStage({ stageInput, productCard, guestCheckout }: QuickViewGuestCheckoutStageProps): react_jsx_runtime.JSX.Element;

/**
 * A site's own Location map look. Absent = the Kismet default (grey until hover, slate pins).
 * `mapId` is a Google Cloud map ID whose map style holds the site's colors (Map Management API,
 * project playgroundist); with it set, the map is shown in full color at rest. `pinColor` alone
 * keeps the map grey.
 */
interface LocationMapStyle {
    readonly mapId?: string;
    /** Resting attraction pin color, e.g. the site's brand color. Hovered pins stay ATTRACTION_PIN_ACTIVE_COLOR. */
    readonly pinColor?: string;
}

/** The display data a host can project onto a result pin without a catalog adapter. */
interface ProductMapItem {
    readonly id: string;
    readonly slug: string;
    readonly name: string;
    readonly location: {
        readonly locality: string;
        readonly geo: {
            readonly latitude: number;
            readonly longitude: number;
        };
    };
    readonly imageUrl?: string;
    readonly description?: string;
}
interface ResultsMapProps {
    /** The visible result set — nothing outside it is ever pinned. */
    readonly products: readonly BookableProductCardData[];
    /** A display-only result set from a host's own catalog adapter, when supplied. */
    readonly mapItems?: readonly ProductMapItem[];
    /** Open the product quick view; the results composite passes its card path. */
    readonly onOpenProduct: (productSlug: string) => void;
    readonly activeProductSlug?: string | null;
    readonly onCloseProduct?: () => void;
    /** Google Maps browser key; defaults to NEXT_PUBLIC_GOOGLE_MAPS_API_KEY. */
    readonly mapsApiKey?: string;
    /** Show the no-key map status notice. Results maps hide developer wording by default. */
    readonly showMapNotice?: boolean;
    /** Map ID for advanced markers; defaults to NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID, then DEMO_MAP_ID. */
    readonly mapId?: string;
    /** Basemap kit address: draw Kismet's own tiles and never load Google. Defaults to NEXT_PUBLIC_KISMET_BASEMAP_URL. */
    readonly basemapUrl?: string;
    readonly basemapLook?: 'silver' | 'subtle' | 'dark';
    readonly grayUntilHover?: boolean;
}
declare function ResultsMap({ products, mapItems, onOpenProduct, activeProductSlug, onCloseProduct, mapsApiKey, mapId, basemapUrl, basemapLook, grayUntilHover, showMapNotice }: ResultsMapProps): react_jsx_runtime.JSX.Element;

type PropertyDrawerAppearance = 'floating' | 'flush';

/** Catalog groups. (split of contracts.ts, KIS-18884 F1.) */
/** Catalog grouping returned by Developer API v0.7.1. */
interface BookableProductGroupData {
    readonly resourceType: 'bookable_product_group';
    readonly type: 'vacation_rental_group';
    readonly id: string;
    readonly slug: string;
    readonly name: string;
    readonly description?: string;
    readonly collection: {
        readonly id: string;
        readonly slug: string;
        readonly name: string;
    };
    readonly classification: {
        readonly marketingRegion?: string;
        readonly tags: readonly string[];
    };
    readonly media: {
        readonly hero?: {
            readonly url: string;
            readonly alt?: string;
            readonly caption?: string;
        };
    };
    readonly memberCount: number;
    readonly links: {
        readonly self: string;
        readonly bookableProducts: string;
    };
}
type VacationRentalGroupData = BookableProductGroupData & {
    readonly type: 'vacation_rental_group';
};

/**
 * Injectable booking-rail data (KIS-18814 follow-up). All or none: a host that serves its own
 * calendar also serves the fee-inclusive nightly price and the all-in total. Omit all three to
 * read kismet.travel as Elements sites do. Rule: .claude/SOP/BOOKING-RAIL-PRICING.md.
 */

interface BookableProductStayQuoteRequest {
    readonly checkIn: string;
    readonly checkOut: string;
    readonly guests: number;
    readonly signal: AbortSignal;
}
/**
 * The stay's price in the card's own contract (`BookableProductCardStayAvailability`):
 * `available` + `nightlyPrice.amountMinor` = the FEE-INCLUSIVE average per night,
 * (room + every non-tax fee) / nights, in the currency's minor units. `unknown` / `loading` =
 * no quote (the rail shows its empty / "From" state, never a calendar rate); `unavailable` =
 * the stay cannot be booked. Reject (throw) for a failure: the rail logs it once and keeps the
 * safe state. Rule: .claude/SOP/BOOKING-RAIL-PRICING.md.
 */
type BookableProductStayPriceLoader = (slug: string, options: BookableProductStayQuoteRequest) => Promise<BookableProductCardStayAvailability>;
/** The all-in total for a dated stay; null = no quote. Reject (throw) for a failure. */
type BookableProductStayTotalLoader = (slug: string, options: BookableProductStayQuoteRequest) => Promise<{
    readonly totalMinor: number;
    readonly currency: string;
} | null>;
/** The rail calendar; the same shape `loadSheetData` returns as `.calendar`. */
type BookableProductCalendarLoader = (slug: string, options: {
    readonly signal: AbortSignal;
}) => Promise<BookableProductCalendarData>;
interface BookableProductBookingRailReserveHandler {
    /**
     * Hand the selected stay to the host's configured checkout instead of loading
     * a WordPress checkout bundle. Called only for a calendar-accepted stay; this
     * is navigation, not a quote, payment authorization or booking confirmation.
     * Omit to retain the existing hosted inline checkout.
     */
    readonly onReserve?: (selection: {
        readonly slug: string;
        readonly checkIn: string;
        readonly checkOut: string;
        readonly guests: number;
    }) => void;
}
/** The host serves the rail's data: all three loaders, required together. */
interface BookableProductBookingRailHostLoaders {
    readonly loadCalendar: BookableProductCalendarLoader;
    readonly loadStayPrice: BookableProductStayPriceLoader;
    readonly loadStayTotal: BookableProductStayTotalLoader;
}
/** kismet.travel serves the rail's data (Elements behaviour): no loader at all. */
interface BookableProductBookingRailKismetLoaders {
    readonly loadCalendar?: undefined;
    readonly loadStayPrice?: undefined;
    readonly loadStayTotal?: undefined;
}
type BookableProductBookingRailDataLoaders = BookableProductBookingRailReserveHandler & (BookableProductBookingRailHostLoaders | BookableProductBookingRailKismetLoaders);
/** Omit over each member of a union (plain Omit merges the union and loses all-or-none). */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type BookableProductCardStayAvailability = CardStayAvailability;

interface BookableProductCardProps extends WlLinkResolutionProps {
    readonly product: BookableProductCardData;
    /** Optional replacement for the card's own Share and Save controls. */
    readonly actions?: ReactNode;
    readonly saved?: boolean;
    readonly onSelect?: (product: BookableProductCardData) => void;
    readonly onToggleSave?: (product: BookableProductCardData) => void;
    readonly priority?: boolean;
    readonly imageAspectRatio?: string;
    readonly className?: string;
    /** Prefix for the card's property-card@1 item ids; set it when the same rental renders twice on one page. */
    readonly contractItemIdPrefix?: string;
    /** Full photo set when the host has it (KIS-18812); the carousel leads with the hero. */
    readonly gallery?: readonly {
        readonly url: string;
    }[];
    /** Dated, fee-inclusive nightly price for the URL stay (Elements DatedPrice); set by the results grid. */
    readonly stayAvailability?: CardStayAvailability;
    readonly datedPrice?: {
        readonly avgNightlyCents: number;
        readonly currency: string;
        readonly hasTax?: boolean;
    };
    /** A dated availability fetch is in flight: the card shows its price skeleton. */
    readonly isLoadingPrice?: boolean;
    /** Not bookable for the URL stay: the card shows "Change dates" instead of a price (Luxe Maui). */
    readonly isUnavailable?: boolean;
    /** KIS-21011: does not match the active filters. Grey photo only; no "Change dates", still clickable. */
    readonly isFilterMiss?: boolean;
}
interface BookableProductResultsProps extends WlLinkResolutionProps {
    /** Optional standalone checkout handoff for the quick view; omitted hosts retain inline checkout. */
    readonly onReserve?: BookableProductBookingRailDataLoaders['onReserve'];
    /**
     * KIS-23602: book inside the quick view sheet with the GuestCheckout Fixture (the host's quote
     * adapter, card frame and brand). Wins over `onReserve`. The host loads `guest-checkout.css`.
     */
    readonly guestCheckout?: QuickViewGuestCheckoutOptions;
    /** Render a card's actions in its photo corner. Omit to keep the Fixture's controls. */
    readonly renderCardActions?: (product: BookableProductCardData) => ReactNode;
    /** Render the opened property's actions inside the quick view. */
    readonly renderQuickViewActions?: (product: BookableProductCardData) => ReactNode;
    /** The property drawer shell. Defaults to rounded Floating. */
    readonly propertyDrawerAppearance?: PropertyDrawerAppearance;
    readonly products: readonly BookableProductCardData[];
    /** KIS-20902: SDK CollectionAvailability projection; null means host-owned unknown, undefined retains rate-cache transport. */
    readonly availability?: BookableProductCollectionAvailabilityData | null;
    /** Re-runs the host's availability read; the quick view's "Try again" after a failed price read calls it. */
    readonly onRetryAvailability?: () => void;
    /** The host has already filtered and ordered the complete API result set. */
    readonly serverDriven?: boolean;
    /**
     * KIS-21011: keep every home in the scope on screen. Matches first; then a "Do not match your
     * filters" divider and the misses, greyed, in the same sort. Counts and map pins stay
     * matches-only. Default false: the grid shows only the matches, as before.
     */
    readonly showFilterMisses?: boolean;
    /**
     * KIS-21011: the misses a `serverDriven` host fetched (the scope minus `products`), already in
     * the page's sort. Read only with `showFilterMisses`; client-filtered grids derive the misses.
     */
    readonly filterMissProducts?: readonly BookableProductCardData[];
    /** Keeps controls usable when a server-filtered set is empty. */
    readonly collectionSlug?: string;
    /** Called after a canonical data-key write; refresh results through your router. */
    readonly onResultsQueryChange?: (search: string) => void;
    /** Load normalized public SDK data, never storefront credentials or payment data. */
    readonly loadSheetData?: (slug: string, options: {
        readonly checkIn?: string;
        readonly checkOut?: string;
        readonly guests?: number;
        readonly signal: AbortSignal;
    }) => Promise<{
        readonly product: BookableProductDetailData;
        readonly calendar: BookableProductCalendarData;
    }>;
    /** Serializable saved-product identifiers. Read only when `onToggleSave` is set. */
    readonly savedIds?: readonly string[];
    readonly onSelect?: (product: BookableProductCardData) => void;
    /**
     * Host-owned saves. Omit it and hearts use Elements' favorites store (localStorage +
     * the guest's kismet.travel saves), with a "Saved stays" counter above the grid.
     */
    readonly onToggleSave?: (product: BookableProductCardData) => void;
    /** Renders the "Saved stays" counter + dropdown (store-backed hearts only). Default true. */
    readonly showSavedStays?: boolean;
    /**
     * The agent marks in the quick view (lane #13): Muse, ChatGPT and Instinct, each a
     * real link to the agent's brief or the Kismet plugin. Off by default here, because
     * every other link a Fixture renders comes from your resolver and these link off-site
     * by design (the briefs live on the collection's host or kismet.travel; the plugin
     * on chatgpt.com). Pass true to show them; the marks obey the four rules an agent
     * measures (an href, an SVG title, the name as text, never the MCP endpoint).
     */
    readonly agentMarks?: boolean;
    readonly className?: string;
    readonly style?: CSSProperties & {
        '--kismet-results-columns'?: number;
        '--kismet-results-gap'?: string;
    };
    readonly emptyState?: ReactNode;
    /** A card rendered as the grid's first cell, e.g. the group identity tile (Elements
     *  ResultsPage `leadingCard` parity). It is not a product and is never filtered out. */
    readonly leadingCard?: ReactNode;
    /** `full` spans the leading card across the whole row (Elements `leadingCardSpan`). Default `cell`. */
    readonly leadingCardSpan?: 'cell' | 'full';
    readonly imageAspectRatio?: string;
    /**
     * Show the canonical stay ActionBar (sort, Grid/Map layout toggle, filters).
     * Reference: KIS-17838 — the toggle persists `layout`, sort and the filter
     * keys write through the canonical stay URL. Default true.
     */
    readonly showActionBar?: boolean;
    /**
     * Show Elements ResultsPage's results toolbar above the grid: Filters (the Elements
     * FilterDrawer), "N of M listings" and the Best Match sort. The ActionBar then drops its
     * own sort so there is one sort control, as on an Elements results page. Default false.
     */
    readonly filterToolbar?: boolean;
    /**
     * Show the Sort segment in the ActionBar (default true). A site whose page needs no sort
     * (Sarana) passes false. With `filterToolbar` the bar has no sort either way.
     */
    readonly showIslandSort?: boolean;
    /**
     * Host-supplied map canvas rendered in `layout=map` in place of the built-in
     * map (Elements' MapView). The layout choice itself still persists through the canonical URL.
     */
    readonly mapCanvas?: ReactNode;
    /** Editable renderer for the filtered pins and the shared quick-view action. A supplied mapCanvas takes precedence. */
    readonly mapComponent?: ComponentType<ResultsMapProps>;
    /**
     * Google Maps browser key for the built-in map (KIS-18813). Defaults to
     * NEXT_PUBLIC_GOOGLE_MAPS_API_KEY; without either, pins and clusters render
     * without tiles and a notice at the top of the map says why (KIS-18817).
     */
    readonly mapsApiKey?: string;
    /** Show the no-key map status notice. Defaults to false so guests see a clean map. */
    readonly showMapNotice?: boolean;
    /** Google Map ID for advanced markers. Defaults to NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID, then DEMO_MAP_ID. */
    readonly mapId?: string;
}
interface BookableProductGroupIndexProps extends WlLinkResolutionProps {
    readonly groups: readonly BookableProductGroupData[];
    readonly collectionSlug: string;
    readonly collectionName?: string;
    readonly className?: string;
}
type VacationRentalGroupIndexProps = Omit<BookableProductGroupIndexProps, 'groups'> & {
    readonly groups: readonly VacationRentalGroupData[];
};
type VacationRentalCardProps = Omit<BookableProductCardProps, 'product' | 'onSelect' | 'onToggleSave'> & {
    readonly product: VacationRentalCardData;
    readonly onSelect?: (product: VacationRentalCardData) => void;
    readonly onToggleSave?: (product: VacationRentalCardData) => void;
};
type VacationRentalResultsProps = Omit<BookableProductResultsProps, 'products' | 'onSelect' | 'onToggleSave'> & {
    readonly products: readonly VacationRentalCardData[];
    readonly onSelect?: (product: VacationRentalCardData) => void;
    readonly onToggleSave?: (product: VacationRentalCardData) => void;
};
/** Public UI projection, structurally accepting the SDK's parsed CollectionAvailability. */
interface BookableProductCollectionAvailabilityData {
    readonly meta: {
        readonly checkIn: string;
        readonly checkOut: string;
        readonly guests: number;
        readonly nights: number;
    };
    readonly data: readonly {
        readonly slug: string;
        readonly available: boolean | null;
        readonly display?: {
            readonly nightlyMinor: number;
            readonly totalBeforeTaxMinor: number;
            readonly currency: string;
        };
    }[];
}

type PropertyDetailHeadingLevel = 2 | 3;
interface PropertyDetailHeadingInput {
    id?: string;
    level: PropertyDetailHeadingLevel;
    children: React__default.ReactNode;
    className: string;
    style?: React__default.CSSProperties;
}
type PropertyDetailHeadingRenderer = (input: PropertyDetailHeadingInput) => React__default.ReactNode;

interface BookableProductReviewData {
    readonly id: string;
    readonly overallRating: number | null;
    readonly reviewText: string | null;
    readonly hostResponse: string | null;
    readonly reviewerDisplayName: string | null;
    readonly reviewDate: string | null;
}
interface BookableProductReviewsData {
    readonly data: readonly BookableProductReviewData[];
    readonly meta: {
        readonly aggregate: {
            readonly overallRating: number | null;
            readonly reviewCount: number;
        };
    };
}
interface BookableProductPolicyData {
    readonly policyType: string;
    readonly scope: 'VR' | 'VRM' | 'PMS';
    readonly title: string;
    readonly url: string;
    readonly version?: number | null;
    readonly contentHash?: string | null;
    readonly effectiveAt?: string | null;
    /** KIS-17181: sanitized body; `html` renders verbatim, `text` with preserved line breaks. */
    readonly format?: 'html' | 'text';
    readonly body?: string;
}
interface BookableProductCalendarNightData {
    readonly date: string;
    readonly available: boolean;
    readonly nightlyRate: {
        readonly amountMinor: number;
        readonly currency: string;
    } | null;
    readonly minStay?: number;
    readonly checkInAllowed: boolean;
    readonly checkOutAllowed: boolean;
}
/**
 * Synchronized calendar projection returned by the Developer API.
 *
 * A nightly rate is informative calendar data, not a stay quote. Taxes, fees,
 * guest eligibility, expiry, and a payable total are deliberately absent.
 */
interface BookableProductCalendarData {
    readonly data: readonly BookableProductCalendarNightData[];
    readonly meta: {
        readonly start: string;
        readonly end: string;
        readonly lastSyncedAt: string | null;
    };
}
type VacationRentalCalendarData = BookableProductCalendarData;
interface BookableProductStaySelection {
    readonly checkIn: string;
    readonly checkOut: string;
    readonly guests: number;
}
type BookableProductStaySelectionReason = 'dates_required' | 'invalid_date_range' | 'invalid_guest_count' | 'over_capacity' | 'outside_calendar' | 'check_in_not_allowed' | 'check_out_not_allowed' | 'minimum_stay_not_met' | 'unavailable_night';
type BookableProductStaySelectionVerdict = {
    readonly valid: true;
    readonly nights: number;
    /** True only when every selected night carries a rate in one currency. */
    readonly indicativeRatesComplete: boolean;
    readonly currency: string | null;
} | {
    readonly valid: false;
    readonly reason: BookableProductStaySelectionReason;
};
interface BookableProductStayPickerProps {
    readonly productName: string;
    readonly calendar: BookableProductCalendarData;
    readonly checkIn: string;
    readonly checkOut: string;
    readonly onDatesChange: (checkIn: string, checkOut: string) => void;
    readonly guests: number;
    readonly onGuestsChange: (guests: number) => void;
    readonly maxGuests?: number | null;
    /**
     * Receives an availability-valid selection. The host may open Kismet's
     * separately installed secure booking fixture; this callback is not a quote
     * or payment boundary.
     */
    readonly onContinue: (selection: BookableProductStaySelection) => void;
    readonly continueLabel?: string;
    readonly className?: string;
}
type VacationRentalStayPickerProps = BookableProductStayPickerProps;
type BookableProductDetailProps = WlLinkResolutionProps & BookableProductBookingRailDataLoaders & BookableProductDetailOwnProps;
interface BookableProductDetailOwnProps {
    readonly product: BookableProductDetailData;
    /** Optional host renderer for brand treatment inside detail section headings. */
    readonly renderSectionHeading?: PropertyDetailHeadingRenderer;
    readonly reviews?: BookableProductReviewsData;
    readonly policies?: readonly BookableProductPolicyData[];
    /** The manager trust card; absent = no card (Elements behaviour). */
    readonly manager?: BookableProductManagerData;
    readonly saved?: boolean;
    readonly onShare?: (product: BookableProductDetailData) => void;
    readonly onToggleSave?: (product: BookableProductDetailData) => void;
    readonly className?: string;
    /** Google Maps browser key for the Location map; defaults to NEXT_PUBLIC_GOOGLE_MAPS_API_KEY. None → keyless map. */
    readonly mapsApiKey?: string;
    /** The site's own Location map look (Cloud map ID + pin color). Absent = Kismet default (grey until hover). */
    readonly locationMapStyle?: BookableProductLocationMapStyle;
    /** KIS-23493: basemap kit address (lane #117, e.g. https://tiles.ksmt.app/v1) — Kismet's own tiles on the Location map, Google never loads. Defaults to NEXT_PUBLIC_KISMET_BASEMAP_URL. */
    readonly basemapUrl?: string;
    /**
     * KIS-18863 "You might also like": the collection's products in best_fit order (e.g. SDK
     * `vacationRental.list({ sort: 'best_fit' })`). The row keeps the first 20 besides this one,
     * drops those unbookable for the URL's dates, sorts nearest-first, shows 8. Omit = no row.
     */
    readonly similarProducts?: readonly BookableProductCardData[];
    /** KIS-23602: the similar homes' quick view sheet books inside the sheet with the GuestCheckout Fixture. */
    readonly guestCheckout?: QuickViewGuestCheckoutOptions;
    /** Quick-view data for a similar card click (same loader as BookableProductResults). */
    readonly loadSheetData?: BookableProductResultsProps['loadSheetData'];
}
type VacationRentalDetailProps = DistributiveOmit<BookableProductDetailProps, 'product' | 'onShare' | 'onToggleSave'> & {
    readonly product: VacationRentalDetailData;
    readonly onShare?: (product: VacationRentalDetailData) => void;
    readonly onToggleSave?: (product: VacationRentalDetailData) => void;
};
/**
 * Booking rail (KIS-18814), SDK contract `bookable-product-booking-rail` v1
 * (pack `vacation-rental-booking-rail`). Host sets `--kismet-sticky-top` to its
 * sticky header height so the desktop rail sticks below it.
 */
type BookableProductBookingRailProps = WlLinkResolutionProps & BookableProductBookingRailDataLoaders & BookableProductBookingRailOwnProps;
interface BookableProductBookingRailOwnProps {
    readonly product: Pick<BookableProductDetailData, 'id' | 'slug' | 'name' | 'collection' | 'capacity' | 'media'>;
    readonly className?: string;
}
type VacationRentalBookingRailProps = BookableProductBookingRailProps;
/** A site's own Location map look; the contract and its doc live in Elements (LocationMapStyle). */
type BookableProductLocationMapStyle = LocationMapStyle;
/** The Location map alone, for a site page that is not the detail page (e.g. "find your way here" below results). */
interface BookableProductLocationMapProps {
    readonly product: BookableProductDetailData | Pick<BookableProductDetailData, 'location' | 'nearbyAttractions'>;
    readonly mapsApiKey?: string;
    readonly locationMapStyle?: BookableProductLocationMapStyle;
    /** KIS-23493: basemap kit address (Kismet's own tiles, no Google). Defaults to NEXT_PUBLIC_KISMET_BASEMAP_URL. */
    readonly basemapUrl?: string;
    /** false = the host page shows its own heading, address and directions link. Default true ("Location"). */
    readonly showHeading?: boolean;
}

/**
 * The read-only TipTap document a contributor quote holds (KIS-23273, KIS-23272).
 * Contract: fixture-contract-chat-and-contributor.md, section 2. The SDK document is read-only, so the mirror is too:
 * a read-only array does not fit a mutable one. The showcase Fixture's mutable document still fits this type.
 */
interface QuoteDocumentMarkData {
    readonly type: string;
    readonly attrs?: Readonly<Record<string, unknown>>;
}
/** A TipTap JSON node (doc, paragraph, text, hardBreak, ...). */
interface QuoteDocumentNodeData {
    readonly type: string;
    readonly text?: string;
    readonly marks?: readonly QuoteDocumentMarkData[];
    readonly attrs?: Readonly<Record<string, unknown>>;
    readonly content?: readonly QuoteDocumentNodeData[];
}
interface QuoteDocumentData extends QuoteDocumentNodeData {
    readonly type: 'doc';
}

/**
 * Mirrors of the `@kismet-tech/sdk/contributor` types that the contributor Fixtures read (KIS-23271, KIS-23272, KIS-23273).
 * Contract: tmp/storyboards/rocky-point-nov13-demo/reference-2026-11-18/fixture-contract-chat-and-contributor.md, section 2.
 * Fixtures must not import the SDK at run time (src/stay-url-conformance.test.ts), so each type is a local copy with
 * the same field names and the suffix `Data`. `role` and `kind` are strings, so the SDK enums are assignable.
 *
 * TODO(KIS-23283): change these to the `@kismet-tech/sdk/contributor` type imports when Fixtures may depend on that release.
 */

interface ContributorSubjectData {
    readonly kind: string;
    readonly id: string;
    readonly slug: string;
    readonly name: string;
}
interface ContributorProfileData {
    readonly firstName: string | null;
    readonly lastName: string | null;
    /** Digits with the country code. */
    readonly phone: string | null;
    readonly phoneVerified: boolean;
    readonly accountCreatedAt: string;
}
interface ContributorProfileUpdateData {
    readonly firstName?: string;
    readonly lastName?: string;
    /** E.164. */
    readonly phone?: string;
    readonly emailConfirmed?: true;
}
interface ContributorActionItemData {
    readonly id: string;
    readonly roleId: string;
    readonly subjectId: string;
    readonly key: string;
    readonly kind: 'INTERVIEW' | 'NEW_QUESTIONS' | 'CONFIRM_CONTACT';
    readonly status: 'OPEN' | 'DONE';
    readonly completedAt: string | null;
    readonly createdAt: string;
}
type ContributorAnswerStatusData = 'to-finish' | 'sent' | 'on-the-site';
interface ContributorAnswerCountsData {
    readonly all: number;
    readonly toFinish: number;
    readonly sent: number;
    readonly onTheSite: number;
}
interface ContributorRoleData {
    readonly roleId: string;
    readonly role: string;
    readonly subject: ContributorSubjectData & {
        readonly photoUrl: string | null;
    };
    /** YYYY-MM-DD. */
    readonly ownedFrom: string | null;
    readonly ownedUntil: string | null;
    readonly actionItems: readonly ContributorActionItemData[];
    readonly answerCounts: ContributorAnswerCountsData;
}
interface ContributorPublishedQuoteData {
    readonly id: string;
    readonly plainText: string;
    readonly doc: QuoteDocumentData;
    /** True: the person changed the answer after the quote was made. */
    readonly isFromOlderAnswer: boolean;
}
interface ContributorAnswerData {
    /** Null until the first save. */
    readonly answerId: string | null;
    readonly role: string;
    readonly roleId: string;
    readonly subject: ContributorSubjectData;
    readonly question: {
        readonly id: string;
        readonly prompt: string;
        readonly hint: string | null;
        readonly sortOrder: number;
    };
    readonly body: string;
    /** 0 until the first save. */
    readonly draftRevision: number;
    readonly updatedAt: string | null;
    readonly status: ContributorAnswerStatusData;
    readonly publishedQuotes: readonly ContributorPublishedQuoteData[];
}
interface ContributorAnswersQueryData {
    readonly subject?: string;
    readonly status?: ContributorAnswerStatusData;
    readonly cursor?: string;
    /** 1 to 50. */
    readonly limit?: number;
}
interface ContributorAnswersPageData {
    readonly data: readonly ContributorAnswerData[];
    readonly nextCursor: string | null;
    readonly counts: ContributorAnswerCountsData;
    readonly subjects: readonly (ContributorSubjectData & {
        readonly role: string;
        readonly roleId: string;
        readonly counts: ContributorAnswerCountsData;
    })[];
    readonly questionSetVersion: number | null;
    readonly query: ContributorAnswersQueryData;
}
interface ContributorAnswerSaveInputData {
    readonly subjectId: string;
    readonly questionId: string;
    readonly body: string;
    readonly draftRevision: number;
}
interface ContributorAnswerSaveResultData {
    readonly questionId: string;
    readonly body: string;
    readonly draftRevision: number;
    /** True: a newer save was on the server and this save wrote over it. */
    readonly wroteOverNewerSave: boolean;
}
/** What a submit sends: every answer of one subject with words, at the revision the browser saw. */
interface ContributorAnswersSubmitInputData {
    readonly subjectId: string;
    readonly questionSetVersion: number;
    readonly answers: readonly {
        readonly questionId: string;
        readonly draftRevision: number;
    }[];
}
interface ContributorAnswersSubmissionData {
    readonly id: string;
    readonly roleId: string;
    readonly subjectId: string;
    readonly submittedAt: string;
    readonly answers: readonly {
        readonly questionId: string;
        readonly body: string;
        readonly draftRevision: number;
    }[];
}
type ContributorInviteRedeemResultData = {
    readonly kind: 'redeemed';
} | {
    readonly kind: 'other-person';
    readonly signedInEmail: string | null;
};
/** One published quote of a contributor, for a guest page (`Kismet.getContributorQuotes`, `contributorQuotesFromShowcase`). */
interface ContributorQuoteData {
    readonly id: string;
    readonly sortOrder: number;
    readonly doc: QuoteDocumentData;
    readonly plainText: string;
    readonly contributor: {
        readonly firstName: string;
    };
    readonly role: string;
    /** The home the contributor's role is on. */
    readonly contributorHome: {
        readonly slug: string;
        readonly name: string;
    };
    readonly subject: {
        readonly kind: 'HOME';
        readonly slug: string;
        readonly name: string;
    } | {
        readonly kind: 'PLACE';
        readonly placeId: string;
        readonly name: string;
        readonly category: string | null;
        readonly area: string | null;
        readonly photoUrl: string | null;
        readonly distanceMetersFromContributorHome: number | null;
        readonly driveMinutesFromContributorHome: number | null;
    };
}
interface ContributorQuoteEventBasePayloadData {
    readonly quoteId: string;
    readonly subjectKind: 'HOME' | 'PLACE';
    /** The place id for a place; the home slug for a home. */
    readonly subjectId: string;
    readonly contributorHomeSlug: string;
}
/** The 3 quote events the SDK defines (`contributor-events.ts`). The site calls emit; a Fixture never does. */
type KismetContributorQuoteEventData = {
    readonly name: 'Contributor Quote Viewed';
    readonly payload: ContributorQuoteEventBasePayloadData & {
        readonly positionInList: number;
    };
} | {
    readonly name: 'Contributor Quote Subject Link Activated';
    readonly payload: ContributorQuoteEventBasePayloadData & {
        readonly linkedPlaceId: string | null;
    };
} | {
    readonly name: 'Contributor Quote Contributor Home Link Activated';
    readonly payload: ContributorQuoteEventBasePayloadData;
};
/** What the site's server reads for an invite link (`getContributorInvitePreview`). The Fixture never sees the token. */
interface ContributorInvitePreviewData {
    readonly subject: ContributorSubjectData & {
        readonly photoUrl: string | null;
    };
    readonly expiresAt: string | null;
    readonly inviteeFirstName: string | null;
    /** Masked by the server: "ma***@example.com". */
    readonly inviteeEmail: string | null;
    readonly inviterName: string | null;
    readonly inviteePhoneOnFile: boolean;
}
/** The state of one SDK read hook (`useContributorRoles`, `useContributorAnswers`). */
type ContributorReadStateData<Value> = {
    readonly status: 'loading';
    readonly value: null;
    readonly error: null;
} | {
    readonly status: 'ready';
    readonly value: Value;
    readonly error: null;
} | {
    readonly status: 'failed';
    readonly value: null;
    readonly error: unknown;
};

/**
 * Mirrors of the `@kismet-tech/sdk/chat` types that <KismetChatUi> reads (KIS-23270).
 * Contract: tmp/storyboards/rocky-point-nov13-demo/reference-2026-11-18/fixture-contract-chat-and-contributor.md, section 2.
 * Fixtures must not import the SDK at run time (src/stay-url-conformance.test.ts), so each type is a local copy with
 * the same field names. `chatType`, `subject.kind` and `errorCode` are strings, so the SDK values are assignable.
 *
 * TODO(KIS-23283): change these to the `@kismet-tech/sdk/chat` type imports when Fixtures may depend on that release.
 */
interface KismetChatUiTurnData {
    readonly id: string;
    readonly speaker: 'assistant' | 'participant';
    readonly words: string;
    readonly kind: 'spoken' | 'typed';
    readonly startedAtEpochMilliseconds: number;
}
type KismetChatUiCardStateData = 'asking' | 'linked' | 'declined';
interface KismetChatUiPlaceCardData {
    /** Always `place:<googlePlaceId>`. One card per place per thread. */
    readonly id: string;
    readonly kind: 'place';
    readonly state: KismetChatUiCardStateData;
    /** The words the participant used for the place. */
    readonly mentionText: string;
    readonly place: {
        readonly googlePlaceId: string;
        /** Set when Kismet holds the place. Then a stored photo exists. */
        readonly kismetPlaceId: string | null;
        readonly name: string;
        readonly address: string | null;
        readonly category: string | null;
    };
    readonly offeredAtEpochMilliseconds: number;
    readonly answeredAtEpochMilliseconds: number | null;
}
type KismetChatUiCardData = KismetChatUiPlaceCardData;
/** new: nothing said. open: words not written up yet. written-up: the answers are current. */
type KismetChatUiThreadStateData = 'new' | 'open' | 'written-up';
interface KismetChatUiThreadData {
    readonly state: KismetChatUiThreadStateData;
    readonly turns: readonly KismetChatUiTurnData[];
    readonly cards: readonly KismetChatUiCardData[];
    readonly voice: {
        readonly secondsLeft: number;
        readonly isLiveNow: boolean;
    };
}
interface KismetChatUiWrittenAnswerData {
    /** A topic id from the description's topics. */
    readonly questionId: string;
    readonly body: string;
}
type KismetChatUiVoiceUnavailableReasonData = 'not-configured' | 'monthly-cap-reached' | 'time-used' | 'live-on-another-screen';
interface KismetChatUiDescriptionData {
    readonly chatType: string;
    readonly subject: {
        readonly kind: string;
        readonly id: string;
        readonly slug: string;
        readonly name: string;
        readonly photoUrl: string | null;
    };
    readonly assistant: {
        readonly name: string;
    };
    readonly participant: {
        readonly firstName: string | null;
    };
    readonly topics: readonly {
        readonly id: string;
        readonly prompt: string;
        readonly hint: string | null;
    }[];
    readonly typedReply: {
        readonly isAvailable: boolean;
        readonly unavailableReason: string | null;
    };
    readonly voice: {
        readonly isAvailable: boolean;
        readonly unavailableReason: KismetChatUiVoiceUnavailableReasonData | null;
        readonly secondsLeft: number;
        readonly secondsLimit: number;
    };
}
type KismetChatUiFinishReasonData = 'participant-ended' | 'assistant-ended' | 'limit' | 'quiet' | 'hidden' | 'lost';
type KismetChatUiFailedActionData = 'open' | 'start-voice' | 'reply' | 'finish';
type KismetChatUiVoiceActivityData = 'assistant-speaking' | 'listening';
interface KismetChatUiLoadedStateData {
    readonly description: KismetChatUiDescriptionData;
    readonly thread: KismetChatUiThreadData;
    readonly writtenAnswers: readonly KismetChatUiWrittenAnswerData[];
}
/** The state of the SDK chat controller (`ChatControllerState`). The Fixture draws it and keeps no second copy. */
type KismetChatUiControllerStateData = {
    readonly status: 'loading';
} | (KismetChatUiLoadedStateData & {
    readonly status: 'ready';
}) | (KismetChatUiLoadedStateData & {
    readonly status: 'voice-connecting';
}) | (KismetChatUiLoadedStateData & {
    readonly status: 'voice-live';
    readonly voice: {
        readonly activity: KismetChatUiVoiceActivityData;
        readonly isMuted: boolean;
        readonly secondsLeft: number;
    };
}) | (KismetChatUiLoadedStateData & {
    readonly status: 'replying';
}) | (KismetChatUiLoadedStateData & {
    readonly status: 'finishing';
}) | (Partial<KismetChatUiLoadedStateData> & {
    readonly status: 'failed';
    readonly failedAction: KismetChatUiFailedActionData;
    /** A `KismetChatErrorCode` of the SDK, or `unknown`. */
    readonly errorCode: string;
    /** Never shown: it can hold server text. */
    readonly errorMessage?: string;
    readonly canRetry: boolean;
});
type KismetChatUiControllerStatusData = KismetChatUiControllerStateData['status'];

/**
 * Policy page contract for Fixtures (KIS-17181), derived from Elements'
 * packages/elements/src/elements/VRPolicyPage.contract.ts (mount props `{ slug, collection,
 * policyType }`, route `{property}/policies/{policyType}`) and its render,
 * build/blocks/vr-policy-page/render.php. Data comes from the Developer API's
 * listVacationRentalPolicies entry, whose body is server-sanitized with a `format` (AW-382).
 */

/** `html` is server-sanitized (render verbatim); `text` is plain (render with line breaks). */
type BookableProductPolicyBodyFormat = 'html' | 'text';
/** One effective policy WITH its body — what a policy page renders. */
interface BookableProductPolicyPageData extends BookableProductPolicyData {
    readonly format: BookableProductPolicyBodyFormat;
    readonly body: string;
}
interface BookableProductPolicyPageProps extends WlLinkResolutionProps {
    /** The property this policy belongs to: slug for the back link, name for its label. */
    readonly product: {
        readonly slug: string;
        readonly name: string;
    };
    /** The manager's display name, shown as provenance on a collection-scoped (VRM) policy. */
    readonly collectionName?: string;
    readonly policy: BookableProductPolicyPageData;
    /** The visitor's stay, carried back to the property page so their dates survive the detour. */
    readonly stay?: WlLinkStay;
    readonly className?: string;
}

/**
 * Evaluate only the synchronized availability contract carried by the
 * Developer API calendar. This intentionally does not calculate a quote.
 */
declare function evaluateBookableProductStay(calendar: BookableProductCalendarData, selection: BookableProductStaySelection, maxGuests?: number | null): BookableProductStaySelectionVerdict;

type GuestLoginMethod = 'google' | 'apple' | 'email' | 'passkey';
interface GuestLoginTriggerProps {
    guestName?: string | null;
    loading?: boolean;
    onClick: () => void;
    className?: string;
}
interface GuestLoginDialogProps {
    open: boolean;
    brandName: string;
    brandLogoUrl?: string | null;
    /** HTTPS URL issued by the BFF. No provider or session credentials in this URL. */
    frameUrl: string;
    /** Exact origin of the Kismet-controlled auth surface. */
    trustedOrigin: string;
    onClose: () => void;
    /** Notification only: re-read the same-origin session. A message is never proof of login. */
    onComplete: () => void;
    error?: string;
}
/** "Add a card" frame issued by the BFF (lane #4a). Same shape and trust rules as GuestLoginDialogProps. */
interface GuestWalletCaptureDialogProps {
    open: boolean;
    brandName: string;
    brandLogoUrl?: string | null;
    /** HTTPS URL issued by the BFF's wallet-prepare. Carries a single-use request id, never a secret. */
    frameUrl: string;
    /** Exact origin of the Kismet-controlled card capture surface. */
    trustedOrigin: string;
    onClose: () => void;
    /** Notification only: re-read the same-origin session for hasPaymentOnFile. A message is never proof of a saved card. */
    onComplete: () => void;
    error?: string;
}
interface GuestSignInOptionsProps {
    /** Checkout supplies its own invitation heading and public-only description. */
    context?: 'checkout';
    brandName: string;
    methods: readonly {
        id: GuestLoginMethod;
        available: boolean;
        unavailableReason?: string;
    }[];
    onChoose: (method: GuestLoginMethod) => void;
    busy?: GuestLoginMethod;
    message?: string;
}
interface GuestAccountIdentityData {
    readonly id: string;
    readonly guestProfileId: string;
    readonly email: string | null;
    readonly phone: string | null;
    readonly firstName: string | null;
    readonly lastName: string | null;
    readonly displayName: string | null;
    readonly avatarUrl: string | null;
    readonly emailVerified: boolean;
    readonly phoneVerified: boolean;
}
interface GuestAccountMembershipData {
    readonly collection: {
        readonly id: string;
        readonly slug: string;
        readonly name: string;
    };
    readonly status: "ACTIVE" | "CANCELED";
    readonly tier: string | null;
    readonly joinedAt: string;
}
interface GuestAccountBookingData {
    readonly id: string;
    readonly confirmationCode: string | null;
    readonly status: string;
    readonly isSandbox: boolean;
    readonly checkIn: string;
    readonly checkOut: string;
    readonly nights: number;
    readonly guests: number | null;
    readonly currency: string;
    readonly totalPaidMinor: number | null;
    readonly balanceDueMinor: number | null;
    readonly vacationRental: {
        readonly slug: string;
        readonly name: string;
    };
}
interface GuestAccountSaveData {
    readonly id: string;
    readonly savedAt: string;
    readonly checkIn: string | null;
    readonly checkOut: string | null;
    readonly vacationRental: {
        readonly slug: string;
        readonly name: string;
        readonly url?: string;
        readonly imageUrl?: string | null;
    };
    readonly quote?: {
        readonly totalMinor: number;
        readonly currency: string;
        readonly quotedAt: string;
        readonly expiresAt: string;
    } | null;
}
interface GuestAccountData {
    readonly identity: GuestAccountIdentityData;
    readonly memberships: readonly GuestAccountMembershipData[];
    readonly bookings: {
        readonly data: readonly GuestAccountBookingData[];
        readonly page: {
            readonly limit: number;
            readonly nextCursor: string | null;
        };
    };
    readonly saves: {
        readonly data: readonly GuestAccountSaveData[];
        readonly page: {
            readonly limit: number;
            readonly nextCursor: string | null;
        };
    };
    readonly hasPaymentOnFile: boolean;
}
interface GuestAccountDrawerProps extends WlLinkResolutionProps {
    open: boolean;
    brandName: string;
    brandLogoUrl?: string | null;
    account: GuestAccountData;
    onClose: () => void;
    onSignOut: () => void;
    onRemoveSave?: (save: GuestAccountSaveData) => void;
    busy?: boolean;
    error?: string;
    onManageSignIn?: () => void;
    /** Renders "Add a card" on the account tab. Supplied only when the site offers card capture (lane #4a). */
    onAddCard?: () => void;
}

/**
 * Props-only types for <HomeownerShowcase> (KIS-213 / KIS-22174).
 * Spec: tmp/storyboards/rocky-point-nov13-demo/BUILD-CONTRACT-v2.md §1 (link mark) + §2 (payload),
 * deck slide 53 (guest map C2).
 *
 * TODO(KIS-22174): local mirror of the SDK `HomeownerShowcase` type (Kismet-SDK PR #543).
 * Replace with the `@kismet-tech/sdk` import once Fixtures depends on that release.
 */
/** A TipTap mark. `link` marks carry LinkAttrs (contract §1). */
interface TipTapMark {
    type: string;
    attrs?: Record<string, unknown>;
}
/** A TipTap JSON node (doc, paragraph, text, hardBreak, ...). */
interface TipTapNode {
    type: string;
    text?: string;
    marks?: TipTapMark[];
    attrs?: Record<string, unknown>;
    content?: TipTapNode[];
}
type TipTapDoc = TipTapNode & {
    type: 'doc';
};
/** The `link` mark attrs from kismet.travel's EntityLink extension (contract §1). */
type LinkAttrs = {
    linkType: 'wl-page' | string;
    /** 'PLACE' | 'VACATION_RENTAL' | 'VR_GROUP' | any existing WhiteLabelPageType. */
    pageType: string;
    entityType: string;
    /** null for places (no slug yet). */
    entitySlug: string | null;
    collectionSlug: string;
    /** Required when pageType = PLACE. */
    placeId: string | null;
    label: string;
};
interface HomeownerShowcaseQuote {
    id: string;
    sortOrder: number;
    doc: TipTapDoc;
}
interface HomeownerShowcasePlace {
    /** 1-based, order of first appearance across quotes. */
    number: number;
    placeId: string;
    name: string;
    category: string | null;
    area: string | null;
    lat: number;
    lng: number;
    photoUrl: string | null;
    distanceMeters: number | null;
    driveMinutes: number | null;
    /** Client-site path when the place has a WL page, else null. */
    wlPath: string | null;
}
/** Contract §2: `GET /developer/vacation-rentals/:slug/homeowner-showcase` (and the staff draft preview). */
interface HomeownerShowcase {
    home: {
        slug: string;
        name: string;
        lat: number | null;
        lng: number | null;
    };
    owner: {
        firstName: string;
    };
    quotes: HomeownerShowcaseQuote[];
    places: HomeownerShowcasePlace[];
}
/** The site turns a link mark into its own href; null = render no link. */
type HomeownerShowcaseResolveHref = (linkAttrs: LinkAttrs) => string | null;
interface HomeownerShowcaseProps {
    data: HomeownerShowcase;
    /** Google Maps browser key. Empty = no map (the list still renders). */
    googleMapsApiKey: string;
    /** Map ID for advanced markers; defaults to NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID, then DEMO_MAP_ID. */
    googleMapsMapId?: string;
    resolveHref?: HomeownerShowcaseResolveHref;
}

/**
 * Pure helpers for a TipTap quote document (KIS-23273; also used by KIS-23272).
 * Contract: fixture-contract-chat-and-contributor.md, section 2 (`QuoteDocumentText`).
 * The document type is the read-only mirror in contract-types/quote-document.ts; the link attrs come from the showcase Fixture.
 */

/** The site turns a link mark into its own href. `null` means: draw no link. */
type QuoteDocumentResolveHref = (linkAttrs: LinkAttrs) => string | null;

/**
 * Props and copy types of <ContributorQuote> and <ContributorQuoteList> (KIS-23273).
 * Contract: tmp/storyboards/rocky-point-nov13-demo/reference-2026-11-18/fixture-contract-chat-and-contributor.md, section 6.1.
 */

interface ContributorQuoteCopy {
    /** The word for a role kind inside the byline, for example `{ OWNER: 'owner' }`. */
    readonly roleLabelByRoleKind: Readonly<Record<string, string>>;
    readonly byline: (bylineInput: {
        readonly contributorFirstName: string;
        readonly roleLabel: string;
    }) => string;
    readonly driveTime: (driveTimeInput: {
        readonly driveMinutes: number;
    }) => string;
    readonly distance: (distanceInput: {
        readonly distanceMeters: number;
    }) => string;
}
interface ContributorQuoteProps {
    /** One item of `Kismet.getContributorQuotes(...)` or of `contributorQuotesFromShowcase(...)`. The site reads it. */
    readonly quote: ContributorQuoteData;
    /** The quote's 0-based place on the page. Default 0. */
    readonly positionInList?: number;
    /** Turns a link mark of the quote's words into an href. `null` or no resolver: plain words. */
    readonly resolveHref?: QuoteDocumentResolveHref;
    /** Site route to the contributor's home page. `null` or no resolver: the home name is plain text. */
    readonly resolveContributorHomeHref?: (contributorHome: {
        readonly slug: string;
        readonly name: string;
    }) => string | null;
    /** The site calls emit with the event. The Fixture never calls emit. */
    readonly onEvent?: (quoteEvent: KismetContributorQuoteEventData) => void;
    readonly copy?: Partial<ContributorQuoteCopy>;
    readonly className?: string;
}
interface ContributorQuoteListProps extends Omit<ContributorQuoteProps, 'quote' | 'positionInList'> {
    readonly quotes: readonly ContributorQuoteData[];
    /** The site's title. With no heading, no heading is drawn. */
    readonly heading?: string;
    readonly headingLevel?: 2 | 3;
    /** Default: all. */
    readonly mostQuotesShown?: number;
}

/**
 * Props, controller shape and copy type of <KismetChatUi> (KIS-23270).
 * Contract: tmp/storyboards/rocky-point-nov13-demo/reference-2026-11-18/fixture-contract-chat-and-contributor.md, sections 3.1 and 3.5.
 */

/** The part of the SDK ChatController the Fixture uses. The SDK ChatController is assignable to it. */
interface KismetChatUiController {
    getState(): KismetChatUiControllerStateData;
    subscribe(onStateChange: (state: KismetChatUiControllerStateData) => void): () => void;
    /**
     * Must run inside a tap (microphone and sound). KIS-24194: sends no consent fields; the person accepted the
     * server's terms first (`voiceConsent`), and the server checks that receipt (KIS-24184).
     */
    startVoice(): Promise<void>;
    toggleMuted(): void;
    /** False: nothing was sent. */
    sendTypedMessage(typedWords: string): Promise<boolean>;
    answerCard(cardId: string, answer: 'yes' | 'no'): Promise<void>;
    finish(reason?: KismetChatUiFinishReasonData): Promise<void>;
    retry(): Promise<void>;
}
/** KIS-24194 (consent contract Codex round 21, KIS-24184): the server's current voice terms. */
interface KismetChatUiVoiceTerms {
    readonly termsText: string;
    /** sha256 hex of `termsText`. The only thing sent back on accept. */
    readonly termsChecksum: string;
}
/** KIS-24194: the consent part of the SDK's `chat.voice` (Kismet-SDK KIS-24185). The SDK `chat(...).voice` is assignable to it. */
interface KismetChatUiVoiceConsent {
    getVoiceTerms(): Promise<KismetChatUiVoiceTerms>;
    /** Rejects with code `voice-consent-terms-mismatch` when the terms changed since they were read. */
    acceptVoiceTerms(termsChecksum: string): Promise<void>;
}
interface KismetChatUiStep {
    readonly title: string;
    readonly detail: string;
}
type WithAssistantName = {
    readonly assistantName: string;
};
type WithParticipantFirstName = {
    readonly participantFirstName: string | null;
};
/** Every word on screen. A value is a string, or a function of the named values. No default holds a client name. */
interface KismetChatUiCopy {
    readonly openingStatusLine: string;
    readonly firstScreenTitle: (titleInput: WithParticipantFirstName) => string;
    readonly firstScreenSteps: readonly KismetChatUiStep[];
    readonly startVoiceButtonLabel: string;
    readonly continueVoiceButtonLabel: string;
    readonly typeAnswersInsteadButtonLabel: string;
    readonly microphoneNote: string;
    /** KIS-24194: the terms text itself comes from the server (`voiceConsent`); these are the words around it. */
    readonly voiceTermsLoading: string;
    readonly voiceTermsCouldNotLoad: string;
    readonly voiceTermsTryAgainButtonLabel: string;
    /** KIS-24194: the "Before we start" dialog that a start button opens until the current terms are accepted. */
    readonly voiceConsentDialogTitle: string;
    /** KIS-24194: the one line under the dialog title. */
    readonly voiceConsentDialogSummary: string;
    /** KIS-24194: shows the server's full terms inside the dialog. */
    readonly voiceConsentReadTermsButtonLabel: string;
    /** KIS-24194: sends only the checksum, then starts the call. */
    readonly voiceConsentAgreeAndStartButtonLabel: string;
    /** KIS-24194: closes the dialog; nothing is sent. */
    readonly voiceConsentNotNowButtonLabel: string;
    /** KIS-24194: title of the large panel with the server's full terms ("Read the terms"). */
    readonly voiceConsentFullTermsTitle: string;
    /** KIS-24194: on the large terms panel, goes back to the "Before we start" card. */
    readonly voiceConsentBackButtonLabel: string;
    readonly voiceTermsChanged: string;
    readonly voiceTermsAcceptFailed: string;
    readonly statusReady: string;
    readonly statusWordsSaved: string;
    readonly statusCalling: string;
    readonly statusAssistantSpeaking: (statusInput: WithAssistantName) => string;
    readonly statusListening: string;
    readonly statusMuted: string;
    readonly statusPaused: string;
    readonly statusAssistantWriting: (statusInput: WithAssistantName) => string;
    readonly voiceTimeLeft: (timeInput: {
        readonly clock: string;
    }) => string;
    readonly introLabel: (introInput: {
        readonly subjectName: string;
    }) => string;
    readonly introLead: string;
    readonly introBody: (introInput: {
        readonly voiceMinutesLimit: number;
    }) => string;
    readonly topicCountHint: (hintInput: {
        readonly topicCount: number;
    }) => string;
    readonly writeUpNowButtonLabel: string;
    readonly tryAgainButtonLabel: string;
    readonly callAgainButtonLabel: string;
    readonly threadLabel: string;
    readonly turnLabelParticipantSpoken: string;
    readonly turnLabelParticipantTyped: string;
    readonly placeCardAskingLabel: string;
    readonly placeCardLinkedLabel: string;
    readonly placeCardYesButtonLabel: string;
    readonly placeCardNoButtonLabel: string;
    readonly placeCardPageLinkLabel: string;
    readonly placeCardMapLinkLabel: string;
    readonly cardAnswerYesWords: (answerInput: {
        readonly placeName: string;
    }) => string;
    readonly cardAnswerNoWords: (answerInput: {
        readonly placeName: string;
    }) => string;
    readonly typedMessageInputLabel: string;
    readonly typedMessagePlaceholder: string;
    readonly sendTypedMessageButtonLabel: string;
    readonly muteButtonLabel: string;
    readonly unmuteButtonLabel: string;
    readonly endVoiceButtonLabel: string;
    readonly typeAnswersButtonLabel: string;
    readonly chatReadOnly: string;
    readonly voiceUnavailableTimeUsed: string;
    readonly voiceUnavailableOtherScreen: string;
    readonly voiceUnavailableTypeInstead: string;
    readonly problemSignedOut: string;
    readonly problemNoAccess: string;
    readonly problemNoTopics: (problemInput: WithAssistantName & {
        readonly subjectName: string;
    }) => string;
    readonly problemCouldNotOpen: string;
    readonly problemWriteUpFailed: string;
    readonly problemMicrophoneDenied: string;
    readonly problemVoiceCouldNotStart: string;
    /** KIS-24194: 409 `voice-consent-required` (no receipt for the current terms). */
    readonly problemVoiceConsentNeeded: string;
    /** KIS-24194: 409 `voice-consent-terms-not-approved` (LIVE installation while the terms are a draft). */
    readonly problemVoiceNotOpenYet: string;
    /** KIS-24194: 409 `voice-previous-call-closing` after the SDK's own retries. */
    readonly problemPreviousCallClosing: string;
    readonly problemReplyFailed: string;
    readonly writingUpTitle: (titleInput: WithParticipantFirstName & {
        readonly hadVoiceCallThisVisit: boolean;
    }) => string;
    readonly writingUpLead: string;
    readonly writingUpStepEnded: (stepInput: {
        readonly voiceCallLength: string | null;
    }) => string;
    readonly writingUpStepWriting: string;
    readonly writingUpStepSend: (stepInput: WithAssistantName) => string;
    readonly writingUpNote: string;
    readonly endedTitle: (titleInput: WithParticipantFirstName) => string;
    readonly endedLead: (leadInput: WithAssistantName) => string;
    readonly endedAnswersSectionLabel: string;
    readonly endedNoAnswers: string;
    readonly changeAnswersButtonLabel: string;
    readonly callAgainToAddButtonLabel: string;
    readonly showConversationButtonLabel: string;
    readonly hideConversationButtonLabel: string;
}
interface KismetChatUiProps {
    /** `useChatController(options).controller` of the SDK. The Fixture never calls `open()` or `destroy()`. */
    readonly chatController: KismetChatUiController;
    /**
     * KIS-24194: `chat(...).voice` of the SDK. The Fixture reads the server's voice terms through it, shows them, and
     * sends only their checksum when the person agrees. The start button waits for that.
     */
    readonly voiceConsent: KismetChatUiVoiceConsent;
    /** `isChatVoiceSupported()` of the SDK, read on the client. False: no call button. */
    readonly isVoiceSupportedInThisBrowser: boolean;
    /** `always`: the message box also shows with no call, when the server can answer typed words. Default: only in a call. */
    readonly typedMessageMode?: 'during-voice-call-only' | 'always';
    /** Shown only until the chat is open. After that the SDK description gives the names. */
    readonly subjectNameBeforeChatOpens?: string;
    readonly participantFirstNameBeforeChatOpens?: string | null;
    /** When given (also `null`), it wins over the description's photo. */
    readonly subjectPhotoUrl?: string | null;
    /** The round mark in the top bar of the conversation. Not given: the photo of the subject, then the initials of the assistant. */
    readonly assistantAvatarImageUrl?: string | null;
    /** Default 20: the server's rule too. */
    readonly shortestVoiceCallWorthOpeningSeconds?: number;
    /** Default 120. */
    readonly showVoiceSecondsLeftAtOrBelowSeconds?: number;
    /** The site's page for the place of a card. `null` or absent: no page link. */
    readonly resolvePlacePageHref?: (placeCard: KismetChatUiPlaceCardData) => string | null;
    /** The site's photo URL for the place of a card. `null` or absent: no photo. */
    readonly resolvePlacePhotoUrl?: (placeCard: KismetChatUiPlaceCardData) => string | null;
    /** "Change my answers" on the end page. The site routes to the answers page. */
    readonly onChangeWrittenAnswersRequested: () => void;
    /** Absent: the "type my answers" buttons are not drawn. */
    readonly onTypeAnswersInsteadRequested?: () => void;
    readonly copy?: Partial<KismetChatUiCopy>;
    readonly className?: string;
}

/**
 * Props and copy type of <CollectionContributorHome> (KIS-23271).
 * Contract: tmp/storyboards/rocky-point-nov13-demo/reference-2026-11-18/fixture-contract-chat-and-contributor.md, sections 4.1 and 4.4.
 */

interface CollectionContributorHomeGuestSignIn {
    readonly isGoogleSignInAvailable: boolean;
    /** Starts the redirect. It resolves when the browser is leaving, or rejects. */
    readonly onStartGoogleSignIn: () => Promise<void>;
    /** Absent: the email choice is not drawn. */
    readonly onRequestEmailCode?: (emailAddress: string) => Promise<void>;
    readonly onVerifyEmailCode?: (sixDigitCode: string) => Promise<void>;
}
interface CollectionContributorHomePhoneCountryDialCode {
    readonly dialCode: string;
    readonly label: string;
}
type WithOrganization = {
    readonly inviterOrganizationName: string;
};
type WithSubjectName = {
    readonly subjectName: string;
};
type WithFormattedPhone = {
    readonly formattedPhone: string | null;
};
type WithCounts = {
    readonly answeredCount: number;
    readonly questionCount: number;
};
/** Every word on screen. No default holds a client name. */
interface CollectionContributorHomeCopy {
    readonly eyebrow: (eyebrowInput: {
        readonly collectionName: string;
    }) => string;
    readonly checkingTitle: string;
    readonly checkingLede: string;
    /** The title and line when the site gives no `signInContext`: nothing is promised, the person is not known yet. */
    readonly signInTitle: string;
    readonly signInLede: string;
    /** Title = why the person signs in. */
    readonly signInTitleByPurpose: Readonly<Record<CollectionContributorHomeSignInPurpose, string>>;
    /** Second sentence of the line, per purpose. */
    readonly signInPurposeLineByPurpose: Readonly<Record<CollectionContributorHomeSignInPurpose, string>>;
    /** The noun of each subject kind (wire value, for example HOME). A site adds the kinds it uses. */
    readonly signInSubjectNounBySubjectKind: Readonly<Record<string, string>>;
    /** First sentence of the line = what it is about. `isSubjectOfThePerson`: an owner or a partner ("your"), else "the". */
    readonly signInSubjectLine: (values: {
        readonly subjectNoun: string;
        readonly isSubjectOfThePerson: boolean;
    }) => string;
    readonly continueWithGoogleButtonLabel: string;
    readonly openingGoogleButtonLabel: string;
    readonly googleUnavailableNote: string;
    /** Never carries the server text: it is not shown (KIS-22889). */
    readonly googleStartFailed: string;
    /** Shown for a 429 on any contributor sign-in, invite or phone call. */
    readonly tooManyTriesTryLater: string;
    /** Shown when the invite link was used, has expired or is not known (410, or an `invite-*` problem code). */
    readonly inviteNoLongerValid: string;
    readonly signInChoiceDivider: string;
    readonly continueWithEmailButtonLabel: string;
    readonly emailLabel: string;
    readonly sendEmailCodeButtonLabel: string;
    readonly sendingEmailCodeButtonLabel: string;
    readonly useAnotherSignInWayButtonLabel: string;
    readonly useDifferentEmailButtonLabel: string;
    readonly checkEmailTitle: string;
    readonly checkEmailLede: (ledeInput: {
        readonly emailAddress: string;
    }) => string;
    readonly emailCodeLabel: string;
    readonly verifyEmailCodeButtonLabel: string;
    readonly checkingCodeButtonLabel: string;
    readonly signInFailed: string;
    readonly secureSessionNotReady: string;
    readonly backToSiteLinkLabel: string;
    readonly inviteGreeting: (greetingInput: {
        readonly inviteeFirstName: string | null;
    }) => string;
    readonly inviteTitle: (titleInput: WithSubjectName) => string;
    readonly inviteLede: string;
    readonly inviteStartButtonLabel: string;
    readonly inviteOpeningButtonLabel: string;
    readonly inviteNote: (noteInput: {
        readonly collectionName: string;
    }) => string;
    readonly inviteStartFailed: string;
    readonly choosePersonGroupLabel: string;
    readonly otherPersonSignedIn: (personInput: {
        readonly signedInEmail: string | null;
        readonly invitedPersonName: string;
    }) => string;
    readonly continueAsInvitedPersonButtonLabel: (personInput: {
        readonly invitedPersonName: string;
    }) => string;
    readonly staySignedInLinkLabel: (personInput: {
        readonly signedInEmail: string | null;
    }) => string;
    readonly invitedPersonFallbackName: string;
    readonly invitedByLine: (inviterInput: {
        readonly inviterName: string | null;
        readonly inviterOrganizationName: string | null;
    }) => string;
    readonly accountTitle: string;
    readonly accountLede: (ledeInput: WithOrganization) => string;
    readonly accountStepLabels: readonly [string, string];
    readonly firstNameLabel: string;
    readonly lastNameLabel: string;
    readonly phoneLabel: string;
    readonly phoneCountryCodeLabel: string;
    readonly phoneHint: (hintInput: WithOrganization) => string;
    readonly emailLockedLabel: string;
    readonly emailLockedFallback: string;
    readonly emailFromInviteNote: string;
    readonly confirmEmailCheckboxLabel: string;
    readonly createAccountButtonLabel: string;
    readonly creatingAccountButtonLabel: string;
    readonly accountCreateFailed: string;
    readonly accountProfileNotSaved: string;
    readonly noPasswordNote: string;
    readonly notYouNote: (noteInput: WithOrganization) => string;
    readonly inviteLinkNotActiveTitle: string;
    readonly inviteLinkNotActiveLede: (ledeInput: WithOrganization) => string;
    readonly signInLinkLabel: string;
    readonly unavailableTitle: string;
    readonly unavailableLede: string;
    readonly signInAgainLinkLabel: string;
    readonly noRolesTitle: string;
    readonly noRolesLede: (ledeInput: WithOrganization & {
        readonly signedInEmailAddress: string | null;
    }) => string;
    readonly signOutAndTryAnotherButtonLabel: string;
    readonly welcomeTitle: (titleInput: {
        readonly firstName: string | null;
    }) => string;
    readonly toDoSectionTitle: (titleInput: {
        readonly count: number;
    }) => string;
    readonly toDoEmpty: string;
    readonly toDoChatTitle: string;
    readonly toDoNewQuestionsTitle: string;
    readonly toDoProgressLine: (progressInput: WithSubjectName & WithCounts) => string;
    readonly toDoStartLabel: string;
    readonly toDoContinueLabel: string;
    readonly phoneCheckTitle: string;
    readonly phoneCheckIdleLine: (phoneInput: WithFormattedPhone) => string;
    readonly phoneCheckCodeSentLine: (phoneInput: WithFormattedPhone) => string;
    readonly phoneCheckConfirmButtonLabel: string;
    readonly phoneCheckSendingButtonLabel: string;
    readonly phoneCodeLabel: string;
    readonly phoneCheckVerifyButtonLabel: string;
    readonly phoneCheckSendNewCodeButtonLabel: string;
    readonly phoneCheckSendFailed: string;
    readonly phoneCheckVerifyFailed: string;
    /** Shown at the phone check when the texted code has expired or is locked (`phone-code-expired`, `phone-code-locked`). */
    readonly phoneCodeNeedsNewCode: string;
    readonly completedSectionTitle: string;
    readonly completedPhoneLine: string;
    readonly completedChatLine: (lineInput: WithSubjectName) => string;
    readonly roleCardsSectionTitle: (titleInput: {
        readonly count: number;
    }) => string;
    readonly roleAnswersChip: (chipInput: WithCounts) => string;
    readonly roleManagedByChip: (chipInput: WithOrganization) => string;
    readonly roleSeeAnswersLinkLabel: string;
    readonly roleSeeGuestPageLinkLabel: string;
}
interface CollectionContributorHomeProps {
    /** The collection's name, from site config. */
    readonly collectionName: string;
    /** `null` or absent: the lines that name it use `collectionName`. */
    readonly inviterOrganizationName?: string | null;
    /** The site's guest session read. The only source of who is signed in. */
    readonly guestSessionState: 'checking' | 'signed-out' | 'signed-in';
    readonly signedInEmailAddress?: string | null;
    readonly contributorProfile: ContributorProfileData | null;
    /** `useContributorRoles(contributorApi)` of the SDK. Before sign-in: the loading state. */
    readonly contributorRolesReadState: ContributorReadStateData<readonly ContributorRoleData[]>;
    /** `undefined`: this visit has no invite. `null`: the invite link is not active. */
    readonly invitePreview?: ContributorInvitePreviewData | null;
    readonly focusedActionKey?: 'confirm-phone' | 'chat' | null;
    /** Who signs in, about what, and why, when the site knows it from the link the person opened. `null`: not known. */
    readonly signInContext?: CollectionContributorHomeSignInContext | null;
    /** Default true. False: the sign-in and invite buttons are disabled. */
    readonly isSecureSessionReady?: boolean;
    /** Default: `+1` only. */
    readonly phoneCountryDialCodes?: readonly CollectionContributorHomePhoneCountryDialCode[];
    readonly resolveSubjectPhotoUrl?: (role: ContributorRoleData) => string | null;
    readonly resolveSubjectFactsLine?: (role: ContributorRoleData) => string | null;
    /** The photo behind the sign-in card and the status cards. */
    readonly backgroundPhotoUrl?: string | null;
    /** Drawn in an `<aside>` beside the lists. */
    readonly helpContent?: ReactNode;
    readonly resolveChatHref: (subject: ContributorSubjectData) => string | null;
    readonly resolveAnswersHref: (subject: ContributorSubjectData) => string | null;
    readonly resolveSubjectGuestPageHref?: (subject: ContributorSubjectData) => string | null;
    readonly contributorHomeHref: string;
    readonly signInHref: string;
    readonly backToSiteHref?: string | null;
    readonly guestSignIn: CollectionContributorHomeGuestSignIn;
    readonly onSendPhoneCode: () => Promise<{
        readonly expiresAt: string;
    }>;
    readonly onVerifyPhoneCode: (sixDigitCode: string) => Promise<unknown>;
    readonly onRedeemInvite: (redeemInput: {
        readonly continueAsInvitedPerson: boolean;
    }) => Promise<ContributorInviteRedeemResultData>;
    readonly onSaveContributorProfile: (profileUpdate: ContributorProfileUpdateData) => Promise<unknown>;
    readonly onSignOut: () => Promise<void>;
    /** The site reads the session, the roles and the profile again. */
    readonly onContributorChanged: () => Promise<void> | void;
    /** The site routes to the chat of the invite's subject. */
    readonly onInviteRedeemed: (subject: ContributorSubjectData) => void;
    readonly copy?: Partial<CollectionContributorHomeCopy>;
    readonly className?: string;
}
/** Why a signed-out person is asked to sign in. */
type CollectionContributorHomeSignInPurpose = 'open-chat' | 'see-answers' | 'confirm-phone';
/** Every relationship a contributor can have to a subject (the API's ContributorRelationship). */
type CollectionContributorHomeContributorRelationship = 'OWNER' | 'OPERATOR' | 'STAFF' | 'GUEST' | 'PARTNER';
/**
 * What one link into the site knows about the person before sign-in: who + what + why. The site declares it per
 * link; the Fixture builds the words (title = why, line = what). A part that is not known is `null`.
 */
interface CollectionContributorHomeSignInContext {
    readonly contributorRelationship: CollectionContributorHomeContributorRelationship | null;
    /** The wire value of the subject kind, for example `HOME`. */
    readonly subjectKind: string | null;
    readonly purpose: CollectionContributorHomeSignInPurpose | null;
}

/**
 * Props, loaders and copy type of <CollectionContributorAnswers> (KIS-23272).
 * Contract: tmp/storyboards/rocky-point-nov13-demo/reference-2026-11-18/fixture-contract-chat-and-contributor.md, sections 5.1 and 5.4.
 */

/**
 * The four SDK calls the Fixture uses. It makes no other request.
 * Generic over the page type (KIS-22889, review blocker 2): the SDK page has `role: ContributorRoleKind` where the
 * mirror has `string`, so the page from `listAnswers` must reach `buildAnswersSubmitInput` with its own type.
 */
interface CollectionContributorAnswersLoaders<TAnswersPage extends ContributorAnswersPageData = ContributorAnswersPageData> {
    /** `contributorApi.answers.list` */
    readonly listAnswers: (query: ContributorAnswersQueryData) => Promise<TAnswersPage>;
    /** `contributorApi.answers.save`. Newest save wins is inside the SDK call. */
    readonly saveAnswer: (saveInput: ContributorAnswerSaveInputData, options?: {
        readonly signal?: AbortSignal;
    }) => Promise<ContributorAnswerSaveResultData>;
    /** `buildContributorAnswersSubmission` of the SDK. It throws an error with a `code`. */
    readonly buildAnswersSubmitInput: (answersPageOfOneSubject: TAnswersPage) => ContributorAnswersSubmitInputData;
    /** `contributorApi.answers.submit`. The SDK makes the idempotency key. */
    readonly submitAnswers: (submitInput: ContributorAnswersSubmitInputData) => Promise<ContributorAnswersSubmissionData>;
}
interface CollectionContributorAnswersFilter {
    /** `null`: all subjects. */
    readonly subjectIdOrSlug: string | null;
    /** `null`: all labels. */
    readonly answerStatus: ContributorAnswerStatusData | null;
}
/** Every word on screen. The contributor sees three labels only: to finish, sent, on the site. */
interface CollectionContributorAnswersCopy {
    readonly loadingLine: string;
    readonly listHeading: (headingInput: {
        readonly subjectName: string;
        readonly answerCount: number;
    }) => string;
    readonly listHeadingAllSubjects: (headingInput: {
        readonly answerCount: number;
    }) => string;
    readonly subjectListLabel: string;
    readonly subjectListTitle: string;
    readonly allSubjectsLabel: string;
    /** The words for a role kind ("OWNER" → "Owner"). A kind with no entry shows no role words. */
    readonly roleLabelByRoleKind: Readonly<Record<string, string>>;
    readonly filterGroupLabel: string;
    readonly filterAllLabel: string;
    readonly statusLabelToFinish: string;
    readonly statusLabelSent: string;
    readonly statusLabelOnTheSite: string;
    readonly noAnswerYet: string;
    readonly continueChatLinkLabel: string;
    readonly editButtonLabel: string;
    readonly doneEditingButtonLabel: string;
    readonly answerPlaceholder: string;
    readonly saveStateSaved: string;
    readonly saveStateSaving: string;
    readonly saveStateNotSaved: string;
    /** Shown when a save is rejected with 400 `validation`: the answer is over the limit (6000). */
    readonly answerTooLongNote: (limitInput: {
        readonly maximumCharacterCount: number;
    }) => string;
    readonly publishedQuoteLabel: string;
    readonly quoteFromOlderAnswerNote: string;
    readonly showMoreButtonLabel: (moreInput: {
        readonly remainingCount: number;
    }) => string;
    readonly loadingMoreButtonLabel: string;
    readonly emptyNoQuestions: (emptyInput: {
        readonly subjectName: string | null;
    }) => string;
    readonly emptyFilter: string;
    readonly submitHint: string;
    readonly submitButtonLabel: string;
    readonly submittingButtonLabel: string;
    readonly submittedLine: (submittedInput: {
        readonly subjectName: string;
    }) => string;
    readonly submitNothingToSend: string;
    readonly submitAnswersChanged: string;
    readonly submitQuestionsChanged: string;
    readonly submitFailed: string;
    readonly loadFailed: string;
    readonly loadMoreFailed: string;
    readonly tryAgainButtonLabel: string;
    readonly signedOutTitle: string;
    readonly signedOutLede: string;
    readonly signInLinkLabel: string;
    readonly noRolesTitle: string;
    readonly noRolesLede: string;
}
interface CollectionContributorAnswersProps<TAnswersPage extends ContributorAnswersPageData = ContributorAnswersPageData> {
    readonly answersLoaders: CollectionContributorAnswersLoaders<TAnswersPage>;
    /** A server-side `answers.list` for the same filter. Then the first paint needs no request. */
    readonly initialAnswersPage?: TAnswersPage;
    /** Given (also `null` = all): the site controls the subject filter. Absent: the Fixture keeps it. */
    readonly chosenSubjectIdOrSlug?: string | null;
    /** Given (also `null` = all): the site controls the label filter. Absent: the Fixture keeps it. */
    readonly chosenAnswerStatus?: ContributorAnswerStatusData | null;
    /** The site writes its URL. */
    readonly onAnswersFilterChange?: (filter: CollectionContributorAnswersFilter) => void;
    /** Default 20 (1 to 50). */
    readonly answersPerPage?: number;
    /** Default 1200. */
    readonly saveAnswerAfterQuietMilliseconds?: number;
    readonly resolveChatHref?: (subject: ContributorSubjectData) => string | null;
    /** When it gives an href, the label of a published quote is a link to the subject's guest page. */
    readonly resolveSubjectGuestPageHref?: (subject: ContributorSubjectData) => string | null;
    readonly signInHref: string;
    /** Called one time when a loader rejects with HTTP 401. */
    readonly onSignedOut?: () => void;
    readonly onAnswersSubmitted?: (submission: ContributorAnswersSubmissionData) => void;
    readonly copy?: Partial<CollectionContributorAnswersCopy>;
    readonly className?: string;
}

/**
 * Pop-up Fixtures: the host-facing contract.
 * Plan: Linear KIS-23577 (epic), KIS-23580 (this package). Designs: https://claude.ai/artifact/BBX6D6qhffsWUGurFpc7RZ
 *
 * The host owns the words, the pictures and the save. A pop-up never fetches: it calls the host's
 * callback, and the host's server route calls the Kismet SDK (KIS-23579).
 */

/**
 * `checkout_exit_intent` is its own kind (KIS-23626 review): it is a sign-in card, not a marketing
 * sign-up, so a host handler and the pop-up events can tell it from `exit_intent`.
 */
type PopupKind = 'email_capture' | 'exit_intent' | 'checkout_exit_intent' | 'cart_abandonment';
/** Routes a pop-up may open on: every route, or a list of path prefixes ("/" means the home page only). */
type PopupRoutes = 'all' | readonly string[];
/** A headline with one emphasised part, e.g. lead "Save Up To 15% When You", emphasis "Book Direct!". */
interface PopupHeadline {
    lead: string;
    emphasis?: string;
}
interface PopupImage {
    url: string;
    /** Empty string for a decorative picture. */
    alt: string;
}
/**
 * The marketing consent wording the guest sees under the button.
 * `text` should be the collection's sign-up disclosure from Kismet, unchanged, so the consent record
 * can store the exact words. `requiresCheckbox` adds a box that starts UNTICKED (needed for EU, UK and
 * Canada guests, where a pre-ticked box or silence is not consent).
 */
interface PopupConsentDisclosure {
    text: string;
    /** The disclosure's version and hash from Kismet's disclosure read. Kismet rejects a stale hash. */
    version?: string;
    hash?: string;
    privacyHref?: string;
    privacyLabel?: string;
    requiresCheckbox?: boolean;
}
interface PopupEmailSubmission {
    popupKind: PopupKind;
    email: string;
    /** One id per form, the same on a retry or a "send a new code", so Kismet stores one record. */
    requestId: string;
    /** True when the guest ticked the consent box, or when the disclosure needs no box. */
    consentAccepted: boolean;
    /** The exact disclosure shown, for the consent record. */
    disclosureText: string;
    disclosureVersion?: string;
    disclosureHash?: string;
}
/**
 * Resolve `{ ok: true }` only when Kismet took the email. `nextStep: 'enter_code'` means Kismet sent a
 * six-digit code to that address; the pop-up then asks for it in the same card (Nate, 24 Nov 2026).
 * Without `nextStep` the email counts as saved. A thrown error shows the default error line.
 */
type PopupEmailSubmitResult = {
    ok: true;
    nextStep?: 'saved' | 'enter_code';
} | {
    ok: false;
    message?: string;
};
type PopupEmailSubmitHandler = (submission: PopupEmailSubmission) => Promise<PopupEmailSubmitResult>;
/** The code proves the guest owns the address. The host signs the guest in with it (SDK guest auth), then subscribes them. */
interface PopupEmailCodeVerification {
    popupKind: PopupKind;
    email: string;
    requestId: string;
    code: string;
}
type PopupEmailCodeVerifyResult = {
    ok: true;
} | {
    ok: false;
    message?: string;
};
type PopupEmailCodeVerifyHandler = (verification: PopupEmailCodeVerification) => Promise<PopupEmailCodeVerifyResult>;
/**
 * "Continue with Google" (KIS-23626): Google proves the address, so there is no code step. The host
 * starts the sign-in; the guest usually leaves the page (`leaving_page`) and the host finishes the
 * sign-up when they come back. `saved` means the host already has a signed-in guest and subscribed them.
 * No `nextStep` is read as `leaving_page`: the card shows "saved" only for an explicit `saved`, and frees
 * itself after a short wait if the page is still here.
 */
type PopupGoogleSignInRequest = Omit<PopupEmailSubmission, 'email' | 'requestId'>;
type PopupGoogleSignInResult = {
    ok: true;
    nextStep?: 'leaving_page' | 'saved';
} | {
    ok: false;
    message?: string;
};
type PopupGoogleSignInHandler = (request: PopupGoogleSignInRequest) => Promise<PopupGoogleSignInResult>;
/** The SDK defines the matching analytics events; the host sends them (KIS-23579). */
type PopupEventName = 'popup_shown' | 'popup_closed' | 'popup_email_saved';
interface PopupEvent {
    name: PopupEventName;
    popupKind: PopupKind;
}
/** When and where a pop-up may open, and how long it stays away after a close. */
interface PopupTriggerProps {
    /** False keeps the pop-up closed, e.g. for a signed-in guest who is already subscribed. Default true. */
    enabled?: boolean;
    /** The current path, from the host's router. */
    pathname: string;
    /** Browser storage key for this site's pop-up memory, e.g. "eden-crest:offer-popup". */
    storageKey: string;
    /** Days a closed pop-up stays away. Default 7. */
    snoozeDays?: number;
    /** Opens the pop-up at once and skips the memory check. For previews and design review only. */
    forceOpen?: boolean;
    onPopupEvent?: (event: PopupEvent) => void;
}
interface PopupSharedContentProps {
    consentDisclosure: PopupConsentDisclosure;
    onSubmitEmail: PopupEmailSubmitHandler;
    /** Needed when `onSubmitEmail` can answer `nextStep: 'enter_code'`. */
    onVerifyEmailCode?: PopupEmailCodeVerifyHandler;
    emailPlaceholder?: string;
    closeLabel?: string;
}
/** The two marketing pop-ups may also offer Google. The cart pop-up never does: it is not a sign-up. */
interface PopupGoogleSignInContentProps {
    /** When set, a "Continue with Google" button shows below the Sign Up button. */
    onContinueWithGoogle?: PopupGoogleSignInHandler;
    googleLabel?: string;
}
interface EmailCapturePopupProps extends PopupTriggerProps, PopupSharedContentProps, PopupGoogleSignInContentProps {
    routes?: PopupRoutes;
    /** Path prefixes that never show it. Default: checkout and booking confirmation. */
    blockedRoutePrefixes?: readonly string[];
    /** Milliseconds on the site before it opens. Default 30 000. `null` turns the timer off. */
    timedDelayMilliseconds?: number | null;
    /** Touch devices: share of the page scrolled (0 to 1) that opens it. Default 0.5. `null` turns it off. */
    scrollDepthRatio?: number | null;
    /** Without a photo the card is one column. */
    image?: PopupImage;
    logo?: PopupImage;
    headline: PopupHeadline;
    eyebrow?: string;
    submitLabel?: string;
    dismissLabel?: string;
    savedMessage?: string;
}
interface ExitIntentPopupProps extends PopupTriggerProps, PopupSharedContentProps, PopupGoogleSignInContentProps {
    routes?: PopupRoutes;
    blockedRoutePrefixes?: readonly string[];
    /** Milliseconds a guest must be on the page before a move to leave counts. Default 8 000. */
    exitIntentReadingMilliseconds?: number;
    /** Without a photo the card is one column. */
    image?: PopupImage;
    chipLabel?: string;
    headline: PopupHeadline;
    body?: string;
    submitLabel?: string;
    dismissLabel?: string;
    savedMessage?: string;
}
/** Shown wherever a guest gives or confirms an email at checkout. Not marketing consent (KIS-23626). */
declare const DEFAULT_RECOVERY_EMAIL_NOTICE = "We may email you about this booking. Unsubscribe anytime.";
/**
 * Both checkout pop-ups take the same checkout objects the private checkout Fixture shows, so a pop-up
 * cannot state a home, date or total that differs from the checkout under it (KIS-23580 review item 1).
 */
interface PopupCheckoutStayProps {
    /** Path prefixes of the checkout page. These pop-ups open only there. */
    checkoutRoutePrefixes: readonly string[];
    exitIntentReadingMilliseconds?: number;
    property: PrivateCheckoutDetails['property'];
    stay: PrivateCheckoutStay;
    quote: PrivateCheckoutQuote;
    /**
     * The checkout's live status. The pop-up opens only for "ready" and "price-changed", and closes
     * when the status leaves those (expired, dates gone, paying, confirmed).
     */
    status: PrivateCheckoutStatus;
    eyebrow?: string;
    headline?: PopupHeadline;
    finishBookingLabel?: string;
    /** Where "Leave checkout" goes. Without it the link is not shown. */
    leaveCheckoutHref?: string;
    leaveCheckoutLabel?: string;
    /** The notice under the button. Never marketing consent wording. */
    recoveryEmailNotice?: string;
    closeLabel?: string;
    savedMessage?: string;
}
/**
 * Cart abandonment (KIS-23626, Nate 24 Nov 2026): the checkout ALREADY has the guest's email, because
 * they are signed in or they typed it into the checkout form. The card has no email field.
 */
interface CartAbandonmentPopupProps extends PopupTriggerProps, PopupCheckoutStayProps {
    /**
     * The email the checkout already has, from sign-in or from the checkout form. While it is missing
     * the card stays closed: asking for an email on checkout is `CheckoutExitIntentPopup`'s job.
     */
    checkoutEmail: string | undefined;
    onSubmitEmail: PopupEmailSubmitHandler;
    emailQuoteLabel?: string;
}
/**
 * Exit intent on the checkout page: the checkout has NO email yet. The card shows the guest's stay
 * and asks them to sign in (an email code, or Google) so the quote can be kept. It is a sign-in, not
 * a marketing sign-up.
 */
interface CheckoutExitIntentPopupProps extends PopupTriggerProps, PopupCheckoutStayProps, PopupGoogleSignInContentProps {
    onSubmitEmail: PopupEmailSubmitHandler;
    onVerifyEmailCode?: PopupEmailCodeVerifyHandler;
    emailPlaceholder?: string;
    submitLabel?: string;
    privacyHref?: string;
    privacyLabel?: string;
}

export { type ContributorAnswersQueryData as $, type BookableProductStayPriceLoader as A, type BookableProductBookingRailDataLoaders as B, type BookableProductStayQuoteRequest as C, type BookableProductStaySelection as D, type BookableProductStaySelectionReason as E, type BookableProductStaySelectionVerdict as F, type BookableProductStayTotalLoader as G, type CartAbandonmentPopupProps as H, type CheckoutExitIntentPopupProps as I, type CollectionContributorAnswersCopy as J, type CollectionContributorAnswersFilter as K, type CollectionContributorAnswersLoaders as L, type CollectionContributorAnswersProps as M, type CollectionContributorHomeContributorRelationship as N, type CollectionContributorHomeCopy as O, type CollectionContributorHomeGuestSignIn as P, type CollectionContributorHomePhoneCountryDialCode as Q, type CollectionContributorHomeProps as R, type CollectionContributorHomeSignInContext as S, type CollectionContributorHomeSignInPurpose as T, type ContributorActionItemData as U, type ContributorAnswerCountsData as V, type ContributorAnswerData as W, type ContributorAnswerSaveInputData as X, type ContributorAnswerSaveResultData as Y, type ContributorAnswerStatusData as Z, type ContributorAnswersPageData as _, type BookableProductBookingRailHostLoaders as a, type NaturalLanguageSearchBarProps as a$, type ContributorAnswersSubmissionData as a0, type ContributorAnswersSubmitInputData as a1, type ContributorInvitePreviewData as a2, type ContributorInviteRedeemResultData as a3, type ContributorProfileData as a4, type ContributorProfileUpdateData as a5, type ContributorPublishedQuoteData as a6, type ContributorQuoteCopy as a7, type ContributorQuoteData as a8, type ContributorQuoteListProps as a9, type HomeownerShowcasePlace as aA, type HomeownerShowcaseProps as aB, type HomeownerShowcaseQuote as aC, type HomeownerShowcaseResolveHref as aD, type KismetChatUiCardData as aE, type KismetChatUiCardStateData as aF, type KismetChatUiController as aG, type KismetChatUiControllerStateData as aH, type KismetChatUiControllerStatusData as aI, type KismetChatUiCopy as aJ, type KismetChatUiDescriptionData as aK, type KismetChatUiFailedActionData as aL, type KismetChatUiFinishReasonData as aM, type KismetChatUiLoadedStateData as aN, type KismetChatUiPlaceCardData as aO, type KismetChatUiProps as aP, type KismetChatUiStep as aQ, type KismetChatUiThreadData as aR, type KismetChatUiThreadStateData as aS, type KismetChatUiTurnData as aT, type KismetChatUiVoiceActivityData as aU, type KismetChatUiVoiceConsent as aV, type KismetChatUiVoiceTerms as aW, type KismetChatUiVoiceUnavailableReasonData as aX, type KismetChatUiWrittenAnswerData as aY, type KismetContributorQuoteEventData as aZ, type LinkAttrs as a_, type ContributorQuoteProps as aa, type ContributorReadStateData as ab, type ContributorRoleData as ac, type ContributorSubjectData as ad, DEFAULT_GUEST_CHECKOUT_LABELS as ae, DEFAULT_RECOVERY_EMAIL_NOTICE as af, type EmailCapturePopupProps as ag, type ExitIntentPopupProps as ah, type GuestAccountBookingData as ai, type GuestAccountData as aj, type GuestAccountDrawerProps as ak, type GuestAccountIdentityData as al, type GuestAccountMembershipData as am, type GuestAccountSaveData as an, GuestCheckout as ao, type GuestCheckoutAppearance as ap, type GuestCheckoutLabels as aq, type GuestCheckoutLayout as ar, type GuestCheckoutPlacement as as, type GuestCheckoutProps as at, type GuestLoginDialogProps as au, type GuestLoginMethod as av, type GuestLoginTriggerProps as aw, type GuestSignInOptionsProps as ax, type GuestWalletCaptureDialogProps as ay, type HomeownerShowcase as az, type BookableProductBookingRailKismetLoaders as b, type NaturalLanguageSearchBaseProps as b0, type NaturalLanguageSearchFunction as b1, type NaturalLanguageSearchRequest as b2, type NaturalLanguageSearchTriggerProps as b3, type PopupCheckoutStayProps as b4, type PopupConsentDisclosure as b5, type PopupEmailCodeVerification as b6, type PopupEmailCodeVerifyHandler as b7, type PopupEmailCodeVerifyResult as b8, type PopupEmailSubmission as b9, type VacationRentalCalendarData as bA, type VacationRentalCardProps as bB, type VacationRentalDetailProps as bC, type VacationRentalGroupData as bD, type VacationRentalGroupIndexProps as bE, type VacationRentalResultsProps as bF, type VacationRentalStayPickerProps as bG, type WlLinkContext as bH, type WlLinkResolutionProps as bI, WlLinkResolverProvider as bJ, type WlLinkStay as bK, type WlPageTarget as bL, type WlPageType as bM, type WlPolicySubPage as bN, type WlResolveHref as bO, type WlSubPage as bP, createLinkContextResolver as bQ, evaluateBookableProductStay as bR, guestCheckoutPropertyFromProductCard as bS, resolveNoDeclaredLinks as bT, resolveReserveHref as bU, resolveShareHref as bV, resolveWlPageHref as bW, useResolveHref as bX, type PopupEmailSubmitHandler as ba, type PopupEmailSubmitResult as bb, type PopupEvent as bc, type PopupEventName as bd, type PopupGoogleSignInHandler as be, type PopupGoogleSignInRequest as bf, type PopupGoogleSignInResult as bg, type PopupHeadline as bh, type PopupImage as bi, type PopupKind as bj, type PopupRoutes as bk, type PopupTriggerProps as bl, type ProductMapItem as bm, type PropertyDrawerAppearance as bn, type QuickViewGuestCheckoutOptions as bo, QuickViewGuestCheckoutStage as bp, type QuoteDocumentData as bq, type QuoteDocumentMarkData as br, type QuoteDocumentNodeData as bs, type QuoteDocumentResolveHref as bt, ResultsMap as bu, type ResultsMapProps as bv, type TipTapDoc as bw, type TipTapNode as bx, type VRMProperty as by, type VacationRentalBookingRailProps as bz, type BookableProductBookingRailOwnProps as c, type BookableProductBookingRailProps as d, type BookableProductCalendarData as e, type BookableProductCalendarLoader as f, type BookableProductCalendarNightData as g, type BookableProductCardProps as h, type BookableProductCardStayAvailability as i, type BookableProductCollectionAvailabilityData as j, type BookableProductDetailOwnProps as k, type BookableProductDetailProps as l, type BookableProductGroupData as m, type BookableProductGroupIndexProps as n, type BookableProductLocationMapProps as o, type BookableProductLocationMapStyle as p, type BookableProductPolicyBodyFormat as q, type BookableProductPolicyData as r, type BookableProductPolicyPageData as s, type BookableProductPolicyPageProps as t, type BookableProductResultsProps as u, type BookableProductReviewData as v, type BookableProductReviewsData as w, type BookableProductSearchHitData as x, type BookableProductSearchResultData as y, type BookableProductStayPickerProps as z };
