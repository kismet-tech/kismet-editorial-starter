import { ForwardRefExoticComponent, RefAttributes } from 'react';

/** Product data: the card and detail projections every product type shares, plus the vacation-rental pack vocabulary. (split of contracts.ts, KIS-18884 F1.) */
/**
 * Every product type Fixtures renders; mirrors the SDK `BookableProductType`
 * (KIS-18884). Adding one needs a card data shape below and a pack in packs/.
 */
type BookableProductTypeName = 'vacation_rental';
/**
 * The card fields every product type shares (KIS-18884 F2). A collection may
 * mix types, so list code reads only these and asks the type's pack for more.
 */
interface BookableProductCoreCardData {
    readonly resourceType: 'bookable_product';
    readonly type: BookableProductTypeName;
    readonly id: string;
    readonly slug: string;
    readonly name: string;
    readonly tagline?: string;
    readonly shortSummary?: string;
    readonly collection: {
        readonly id: string;
        readonly slug: string;
        readonly name: string;
    };
    readonly location?: {
        readonly locality: string | null;
        readonly region: string | null;
        readonly postalCode: string | null;
        readonly country: string | null;
        readonly geo: {
            readonly latitude: number;
            readonly longitude: number;
            readonly precision: 'approximate';
        } | null;
    };
    readonly media: {
        readonly hero?: {
            readonly url: string;
            readonly alt?: string;
            readonly caption?: string;
        };
        /**
         * KIS-18858: up to 5 card photos, hero first (Developer API
         * `media.cardImages`). Optional — older API responses omit it.
         */
        readonly cardImages?: readonly {
            readonly url: string;
            readonly alt?: string;
            readonly caption?: string;
        }[];
    };
    readonly amenityHighlights: readonly string[];
    readonly pricing?: {
        readonly nightlyFrom: {
            readonly amountMinor: number;
            readonly currency: string;
            readonly horizonDays: number;
        };
    };
    readonly links: {
        readonly self: string;
    };
}
/** The vacation-rental pack: the core card plus rental vocabulary. */
interface VacationRentalCardData extends BookableProductCoreCardData {
    readonly type: 'vacation_rental';
    readonly propertyType?: string;
    readonly capacity: {
        readonly bedrooms: number | null;
        readonly bathrooms: number | null;
        readonly maxGuests: number | null;
    };
}
/** The card data shape of each product type. */
interface BookableProductCardDataByType {
    readonly vacation_rental: VacationRentalCardData;
}
/** Any product's card data, discriminated on `type`; pass `T` to name one type. */
type BookableProductCardData<T extends BookableProductTypeName = BookableProductTypeName> = BookableProductCardDataByType[T];
/**
 * Fixture-ready detail projection returned by the Developer API.
 *
 * Reviews and effective policy links remain separate because they have their
 * own pagination and freshness contracts on the API.
 */
type BookableProductDetailData = Omit<BookableProductCardData, 'media'> & {
    /** Saved editorial highlights; optional on older Developer API responses. */
    readonly highlights?: readonly {
        readonly title: string;
        readonly description?: string;
        readonly icon?: string;
    }[];
    /** Saved selling points, distinct from amenities. */
    readonly uniqueSellingPoints?: readonly string[];
    readonly description: {
        readonly short?: string;
        readonly long?: string;
        readonly hostNotes?: string;
        readonly neighborhood?: string;
    };
    readonly media: {
        readonly hero?: {
            readonly url: string;
            readonly alt?: string;
            readonly caption?: string;
        };
        /** KIS-18858: same card photos as the summary; optional on older APIs. */
        readonly cardImages?: readonly {
            readonly url: string;
            readonly alt?: string;
            readonly caption?: string;
        }[];
        readonly gallery: readonly {
            readonly url: string;
            readonly alt?: string;
            readonly caption?: string;
        }[];
    };
    readonly spaces: readonly {
        readonly id?: string;
        readonly slug?: string;
        readonly name: string;
        readonly spaceType?: string;
        readonly description?: string;
        readonly cover?: {
            readonly url: string;
            readonly alt?: string;
            readonly caption?: string;
        };
        /** KIS-18855: every public-safe photo of the space (cover = images[0]). */
        readonly images?: readonly {
            readonly url: string;
            readonly alt?: string;
            readonly caption?: string;
        }[];
        /** KIS-18855: host-verified room↔photo mapping; absent = unknown. */
        readonly imagesVerified?: boolean;
        readonly beds?: readonly {
            readonly type: string;
            readonly count: number;
        }[];
        readonly bedSummary?: string;
        /** KIS-21887: alternative bed setups, one list each (SDK VacationRentalSpaceBedSchema); absent = none. */
        readonly alternativeBeds?: readonly (readonly {
            readonly type: string;
            readonly count: number;
        }[])[];
        /** KIS-21887: one summary per alternative, same order as alternativeBeds. */
        readonly alternativeBedSummaries?: readonly string[];
    }[];
    readonly nearbyAttractions: readonly {
        readonly name: string;
        readonly type?: string;
        readonly distance?: string;
        /** KIS-18853: exact coords of the public place; absent until it resolved to a Place. */
        readonly geo?: {
            readonly latitude: number;
            readonly longitude: number;
        };
        /** KIS-18853: Google Place ID, when resolved. */
        readonly placeId?: string;
    }[];
    readonly policies: {
        readonly petsAllowed: boolean;
    };
    /**
     * "Good for" use-cases, ranked. The Developer API (KIS-18857) serves
     * `{ key, label, reasons }[]` (max 6); storefront-era data is plain `string[]`.
     * Both render; a pill with reasons reveals them on activation.
     */
    readonly goodFor?: readonly (string | BookableProductGoodForData)[];
};
/** One "Good for" use-case from the Developer API (KIS-18857). */
interface BookableProductGoodForData {
    readonly key: string;
    readonly label: string;
    /** Why it fits, e.g. ["hot tub", "fire pit", "mountain views"]. */
    readonly reasons: readonly string[];
}
/**
 * Manager trust card data (SDK contract `manager-trust-card@1`, from Elements ManagerSection).
 * Every field but name is optional: the card omits what is absent, and no name = no card.
 */
interface BookableProductManagerData {
    readonly name: string;
    /** Collection slug; "Browse all" resolves through the host's COLLECTION route. */
    readonly slug?: string;
    readonly logoUrl?: string | null;
    readonly headquarters?: string | null;
    readonly avgRating?: number | null;
    readonly reviewCount?: number | null;
    readonly propertyCount?: number | null;
    /** The "Browse all" link text, e.g. "Browse all cottages". Unset: "Browse all {propertyCount} properties". */
    readonly browseAllLabel?: string | null;
    readonly website?: string | null;
    readonly description?: string | null;
}
type VacationRentalDetailData = BookableProductDetailData & {
    readonly type: 'vacation_rental';
};

/**
 * The look a host may give a processor's card form (Linear KIS-23602, "token
 * gaps"): Stripe's Payment Element and Guesty's tokenization frame render in
 * the processor's own frame, so the page's CSS cannot reach them. These few
 * values are handed to the processor's own styling option.
 *
 * With no theme, each form keeps the exact styling it had before this file,
 * so today's CheckoutPanel is unchanged.
 */
interface ProcessorFormTheme {
    accentColor?: string;
    textColor?: string;
    mutedTextColor?: string;
    borderColor?: string;
    backgroundColor?: string;
    borderRadiusPx?: number;
    /** A CSS font-family value. The processor's frame falls back to its own font when it cannot load this one. */
    fontFamily?: string;
}

/** Presentation contract, NOT a shipped Developer API schema.
 * Only the trusted host adapter may construct authorized views. Never derive
 * identity, prices, policies or payment capabilities from URL parameters.
 */
interface PrivateCheckoutBrand {
    name: string;
    /** Public wordmark. Internal collection names must not be used as branding. */
    logoUrl?: string;
    /** Optional square mark for narrow screens. Falls back to the wordmark. */
    mobileLogoUrl?: string;
    kismetLogoUrl?: string;
    returnUrl?: string;
    supportUrl?: string;
    supportLabel?: string;
}
interface PrivateCheckoutStay {
    checkIn: string;
    checkOut: string;
    nights: number;
    guests: number;
}
interface PrivateCheckoutQuote {
    id: string;
    version: string;
    expiresAt: string;
    currency: string;
    totalMinor: number;
    dueNowMinor: number;
    lines: readonly {
        label: string;
        amountMinor: number;
    }[];
    installments: readonly {
        id: string;
        amountMinor: number;
        date: string;
    }[];
    cancellation: string;
    depositDisclosure?: string;
    consents: readonly {
        id: string;
        version: string;
        text: string;
    }[];
    /** Trusted adapter's combined booking/payment agreement. Other consents remain separate.
     * Each underlying consent ID/version is still required and submitted independently.
     */
    consentGroup?: {
        text: string;
        consentIds: readonly string[];
    };
}
interface PrivateCheckoutGuest {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
}
interface PrivateCheckoutDetails {
    reference: string;
    guest: PrivateCheckoutGuest;
    property: {
        name: string;
        location: string;
        imageUrl?: string;
    };
    stay: PrivateCheckoutStay;
    quote: PrivateCheckoutQuote;
    payment: {
        available: boolean;
        /** Wallet-backed checkout requires an authoritative card binding. */
        requiresAuthorization?: boolean;
        livemode?: boolean;
        merchantLabel: string;
        unavailableReason?: string;
    };
}
type PrivateCheckoutStatus = "ready" | "price-changed" | "expired" | "dates-unavailable" | "declined" | "requires-action" | "processing" | "unknown" | "reservation-pending" | "confirmed";
type PrivateCheckoutView = {
    kind: "signed-out" | "unavailable" | "loading";
    brand: PrivateCheckoutBrand;
} | {
    kind: "authorized";
    brand: PrivateCheckoutBrand;
    details: PrivateCheckoutDetails;
    status: PrivateCheckoutStatus;
    /** Durable idempotency key provided by the authority, not generated per click. */
    operationKey: string;
    outcome?: {
        confirmationCode?: string;
        paidMinor?: number;
        accountUrl?: string;
        emailSent?: boolean;
        syncPending?: boolean;
    };
};
interface PrivateCheckoutSubmission {
    operationKey: string;
    /** Opaque server-issued card binding; no provider credentials or card data. */
    paymentAuthorizationReference?: string;
    quoteId: string;
    quoteVersion: string;
    guest: Pick<PrivateCheckoutGuest, "firstName" | "lastName" | "phone">;
    consents: readonly {
        id: string;
        version: string;
    }[];
}
/** Host implementation must use the agreed public SDK when available.
 * load is read-only; confirm must reconcile retries by the SAME operationKey.
 * Stay selection is fixed by the authorized offer; changes belong in Private Planning.
 * No payment credentials or card fields cross this presentation boundary.
 */
interface PrivateCheckoutAdapter {
    load(): Promise<PrivateCheckoutView>;
    refresh(): Promise<PrivateCheckoutView>;
    confirm(submission: PrivateCheckoutSubmission): Promise<PrivateCheckoutView>;
}

/**
 * The choices a guest can make in the guest checkout, and the payment rail
 * that takes the card (Linear KIS-23602: "It needs to handle everything").
 *
 * Source of the list: today's checkout, the `CheckoutPanel` Element
 * (`packages/elements/src/elements/checkout-panel/`): rate plans, promo code,
 * travel insurance with a guest address, pets, consent boxes, and four
 * payment rails.
 *
 * Rules (KIS-23585 "Already settled"):
 * - Every amount here is a field of the PMS quote. Nothing is added up or
 *   inferred in the browser. A choice changes the price only through a new
 *   quote from the host adapter.
 * - A section is shown only when the quote offers it. No empty box.
 */
/** One rate plan of the PMS quote. `totalMinor` is that plan's own PMS total. */
interface GuestCheckoutRatePlanOption {
    id: string;
    label: string;
    totalMinor: number;
    cancellation?: string;
    /** The PMS's own discount on this plan. Never computed from prices. */
    savingsPercent?: number;
    selected: boolean;
}
/** One travel insurance plan the PMS offers for this stay (Guesty: Basic, Extended). */
interface GuestCheckoutInsurancePlan {
    id: string;
    label: string;
    summary?: string;
    amountMinor: number;
    selected: boolean;
}
/**
 * Travel insurance. Two shapes of one offer:
 * - `plans`: the guest picks one plan or "No coverage" (Guesty).
 * - no `plans`: one amount the guest accepts or declines (Track / Red Sky).
 */
interface GuestCheckoutInsuranceOffer {
    providerLabel: string;
    amountMinor: number;
    accepted?: boolean;
    disclosureUrl?: string;
    plans?: readonly GuestCheckoutInsurancePlan[];
    /** The insurer needs the guest's address when a plan is taken. */
    guestAddressRequired?: boolean;
}
/** Pets on the stay. The pet fee itself is a line of the PMS quote. */
interface GuestCheckoutPetOffer {
    allowed: boolean;
    count: number;
    maximum: number;
    perPetAmountMinor?: number;
}
/** One policy the guest must agree to. `required` means a box the guest ticks. */
interface GuestCheckoutConsent {
    id: string;
    version: string;
    text: string;
    required?: boolean;
    url?: string;
}
interface GuestCheckoutGuestAddress {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    /** ISO 3166-1 alpha-2. */
    country: string;
}
declare const EMPTY_GUEST_CHECKOUT_ADDRESS: GuestCheckoutGuestAddress;
declare function guestAddressProblem(guestAddress: GuestCheckoutGuestAddress): string;
/**
 * Who takes the card. The value is declared on the checkout root
 * (`data-guest-checkout-payment-rail`), so the audit knows which frame may
 * hold card fields.
 * - `kismet-card-frame`: the Kismet-origin card frame (provider-forward rail).
 * - `stripe`: Stripe's Payment Element on the property's own Stripe account.
 * - `kismet-pay`: Stripe on the Kismet platform account.
 * - `guesty-pay`: Guesty's tokenization frame.
 */
declare const GUEST_CHECKOUT_PAYMENT_RAILS: readonly ["kismet-card-frame", "stripe", "kismet-pay", "guesty-pay"];
type GuestCheckoutPaymentRail = (typeof GUEST_CHECKOUT_PAYMENT_RAILS)[number];
/** What a rail needs to mount. Publishable keys only; never a secret. */
interface GuestCheckoutPaymentRailConfig {
    stripe?: {
        publishableKey: string;
        accountId?: string | null;
    };
    kismetPay?: {
        publishableKey: string;
        sellerKey?: string;
    };
    guestyPay?: {
        providerId: string;
        listingId: string;
    };
}
/** The guest's choices. Each change asks the host adapter for a new PMS quote. */
interface GuestCheckoutChoices {
    ratePlanId?: string;
    promoCode?: string;
    /** A plan id, or `null` when the guest declined cover. */
    insurancePlanId?: string | null;
    travelInsuranceAccepted?: boolean;
    pets?: number;
}
/** What a token rail hands the host to book: a processor token, never a card value. */
interface GuestCheckoutBookingRequest {
    quoteId: string;
    paymentToken: string;
    paymentRail: GuestCheckoutPaymentRail;
    guest: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        address?: GuestCheckoutGuestAddress;
    };
    /**
     * The stay and the guest's choices this quote was priced for. The host books with the same
     * values today's checkout posts: the home, dates, guests, rate plan, promo code, travel
     * coverage plan and pet count. The host never takes a price from here.
     */
    stay: {
        property: string;
        checkIn: string;
        checkOut: string;
        guests: number;
    };
    choices: GuestCheckoutChoices;
    expectedTotal: {
        amountCents: number;
        currency: string;
    };
    acceptedPolicies: readonly string[];
    attribution?: {
        kidSid?: string;
        bookingSource?: string;
    };
}

/** The strict stay intent. The same four fields the checkout URL carries. */
interface GuestCheckoutStayIntent {
    property: string;
    checkIn: string;
    checkOut: string;
    guests: number;
}
/** The stay plus the guest's choices (KIS-23602). Each change of a choice is a new PMS quote. */
interface GuestCheckoutSelection extends GuestCheckoutChoices {
    intent: GuestCheckoutStayIntent;
    addOnIds?: readonly string[];
    paymentScheduleId?: string;
}
/**
 * One fee or charge of the PMS quote. `type`, `normalType`, `adjustableBy` and `description`
 * are today's invoice item fields with the same names, types and values
 * (`QuoteResponse.pricing.invoiceItems[]` in the `CheckoutPanel` Element), passed through
 * untouched. `amountMinor` is the PMS amount in cents; a discount is negative.
 */
interface GuestCheckoutQuoteLine {
    label: string;
    amountMinor: number;
    kind?: "rent" | "fee" | "tax" | "discount" | "add-on" | "insurance" | "pet";
    /** The PMS line type, for example "TAX", "CLEANING_FEE", "DISCOUNT". */
    type?: string;
    /** The PMS short code, for example "CF", "AFE", "CO". */
    normalType?: string;
    /** The PMS prices this line by the pet count. */
    adjustableBy?: "pets";
    /** Guesty puts the coupon code here for a discount line. Guest-facing. */
    description?: string | null;
}
interface GuestCheckoutQuote {
    id: string;
    version: string;
    expiresAt: string;
    currency: string;
    totalMinor: number;
    /** Absent when the PMS quote has no due-today amount. Never derived. */
    dueNowMinor?: number;
    lines: readonly GuestCheckoutQuoteLine[];
    installments: readonly {
        id: string;
        amountMinor: number;
        date: string;
    }[];
    cancellation: string;
    depositDisclosure?: string;
    consents: readonly GuestCheckoutConsent[];
    consentGroup?: {
        text: string;
        consentIds: readonly string[];
    };
    addOnOffers?: readonly {
        id: string;
        label: string;
        amountMinor: number;
        selected: boolean;
    }[];
    insuranceOffer?: GuestCheckoutInsuranceOffer;
    promo?: {
        code: string;
        status: "applied" | "invalid";
    };
    /** True when the PMS can price a promo code for this home. The field is hidden otherwise. */
    promoCodeEntryOffered?: boolean;
    ratePlanOptions?: readonly GuestCheckoutRatePlanOption[];
    petOffer?: GuestCheckoutPetOffer;
    scheduleOptions?: readonly {
        id: string;
        label: string;
        dueNowMinor: number;
        selected: boolean;
    }[];
}
interface GuestCheckoutQuoteEvidence {
    source: string;
    mode: "fixture" | "test" | "live";
}
/** `merchantLabel` is the brand that charges the card. Never Kismet on the PMS rail. */
interface GuestCheckoutPayment {
    available: boolean;
    merchantLabel: string;
    unavailableReason?: string;
    /** Who takes the card (KIS-23602). Absent means the Kismet card frame. */
    rail?: GuestCheckoutPaymentRail;
    railConfig?: GuestCheckoutPaymentRailConfig;
}
type GuestCheckoutQuoteResult = {
    status: "available";
    quote: GuestCheckoutQuote;
    payment: GuestCheckoutPayment;
    evidence: GuestCheckoutQuoteEvidence;
} | {
    status: "unavailable";
    reason: string;
    evidence: GuestCheckoutQuoteEvidence;
} | {
    status: "invalid_intent";
    issues: readonly string[];
} | {
    status: "authority_unavailable";
    reason: string;
    evidence: GuestCheckoutQuoteEvidence;
};
/** The ten PrivateCheckout statuses plus the three guest ones (SDK `GUEST_CHECKOUT_STATUSES`). Derived, so the two cannot drift. */
type GuestCheckoutStatus = PrivateCheckoutStatus | "loading-quote" | "payment-unavailable" | "promo-invalid";
/**
 * Every state the page renders. The two extra values are quote answers with
 * no quote to show: the URL's dates are not valid, or the PMS did not answer.
 */
type GuestCheckoutPageState = GuestCheckoutStatus | "invalid-dates" | "price-check-offline";
interface GuestCheckoutProperty {
    name: string;
    location: string;
    imageUrl?: string;
    /**
     * The unit's type and numbers, typed EXACTLY as the catalog card types them today
     * (`VacationRentalCardData` in `contract-types/product.ts`): a host passes the same
     * `propertyType` and `capacity` it already has. A `null` number is not shown, never guessed.
     */
    propertyType?: VacationRentalCardData["propertyType"];
    capacity?: VacationRentalCardData["capacity"];
    /** The Kismet vacation rental slug. The card frame is mounted for this home. */
    vacationRentalSlug: string;
    vacationRentalId?: string;
}
interface GuestCheckoutOutcome {
    /** The PMS reservation number shown to the guest. */
    confirmationCode?: string;
    reservationId?: string;
}
/**
 * What the host hands the Fixture on first render. With no `quoteResult` the
 * page shows "loading quote" and asks the adapter once. `status` and `outcome`
 * let a preview or a resumed page open in any state.
 */
interface GuestCheckoutInitialView {
    property: GuestCheckoutProperty;
    selection: GuestCheckoutSelection;
    quoteResult?: GuestCheckoutQuoteResult;
    status?: GuestCheckoutStatus;
    outcome?: GuestCheckoutOutcome;
}
/**
 * The host's quote source. `quote` and `refresh` are reads; neither books or charges.
 * `book` is needed only for a token rail (Stripe, GuestyPay): the rail hands the host
 * a processor token and the host posts the booking ONCE through a Kismet route.
 */
interface GuestCheckoutAdapter {
    quote(selection: GuestCheckoutSelection): Promise<GuestCheckoutQuoteResult>;
    refresh(): Promise<GuestCheckoutQuoteResult>;
    book?(bookingRequest: GuestCheckoutBookingRequest): Promise<PayCardSubmitResult>;
}
/** Brand text and links set in site config, with no code change per brand. */
interface GuestCheckoutBrand {
    /** The business the guest pays, as it must read under the button. */
    merchantName: string;
    rentalAgreementUrl?: string;
    cancellationPolicyUrl?: string;
    supportPhone?: string;
    /** Where "choose other dates" goes. A same-origin path or an https URL. */
    changeDatesUrl?: string;
    /** One short line under the price, for example a direct-booking benefit. */
    reservationCardNote?: string;
}
interface GuestCheckoutCardFrameConfig {
    /** The Kismet origin that serves `/embed/pay-card.js`, for example `https://kismet.travel`. */
    kismetOrigin: string;
    /** Journey carriers passed through to the booking. Never guest or card data. */
    attribution?: {
        kidSid?: string;
        bookingSource?: string;
    };
    /** Brand values so the card form inside the frame matches the page. No free text. */
    theme?: PayCardTheme;
    /**
     * The frame's own look on top of what `appearance` already gives it: the font
     * the frame should load (a page font cannot cross into the frame) and rules for
     * the frame's parts. Each entry here wins over the one derived from `appearance`.
     */
    appearance?: {
        variables?: PayCardAppearanceVariables;
        rules?: PayCardAppearance["rules"];
    };
}
interface GuestCheckoutGuestDetails {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
}
/** The three funnel events this Fixture sends through the host's `emit`. */
type GuestCheckoutEmitEventName = "Checkout Opened" | "Payment Submitted" | "Booking Completed";
interface GuestCheckoutEmitPayload {
    vacationRentalSlug: string;
    vacationRentalId?: string;
    vacationRentalName?: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    stayTotalCents: number;
    currency: string;
    quoteId: string;
    surface: "guest_checkout";
    /** `Booking Completed` only: the PMS reservation number. */
    transactionId?: string;
}
type GuestCheckoutEmit = (eventName: GuestCheckoutEmitEventName, payload: GuestCheckoutEmitPayload) => void;
/** True when the quote can be shown: the lines, and due today plus installments, add up to the total. */
declare function validGuestCheckoutQuote(quote: GuestCheckoutQuote): boolean;
/** The page state a quote answer alone leads to, before any card attempt. */
declare function guestCheckoutPageStateFromQuoteResult(quoteResult: GuestCheckoutQuoteResult | undefined): GuestCheckoutPageState;
/** States where a second submit could book the home twice, or cannot work at all. */
declare const GUEST_CHECKOUT_SUBMIT_LOCKED_PAGE_STATES: readonly GuestCheckoutPageState[];
declare function nightsBetween(checkIn: string, checkOut: string): number;

/**
 * The host side of the Kismet Pay card frame (Linear KIS-23585, "Build order"
 * part 2: "Card frame: port, do not import").
 *
 * Ported from kismet-elements
 * `packages/elements/src/elements/checkout-panel/components/KismetPayCardFrame.tsx`.
 * The protocol is kismet.travel `lib/embed/pay-card-protocol.ts`; the script is
 * kismet.travel `public/embed/pay-card.js`.
 *
 * Nothing here carries card data. The stay goes in when the frame mounts. The
 * quote, the guest and the total go in when the guest presses the button. The
 * booking result comes back.
 */

/** What `/embed/pay-card.js` answers a submit with. No field carries card data. */
type PayCardSubmitResult = {
    ok: true;
    reservationId: string;
    confirmationCode: string;
    status: string;
} | {
    ok: false;
    message?: string;
    status?: number;
    outcomeUnknown?: boolean;
};
interface PayCardSubmitDetails {
    quoteId: string;
    /** `address` is sent only when the travel insurer needs it (KIS-23602). */
    guest: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        address?: {
            street: string;
            city: string;
            state: string;
            zipCode: string;
            country: string;
        };
    };
    expectedTotal: {
        amountCents: number;
        currency: string;
    };
    attribution?: {
        kidSid?: string;
        bookingSource?: string;
    };
    acceptedPolicies?: string[];
}
/**
 * Brand values for the card frame's look (kismet.travel `lib/embed/pay-card-theme.ts`).
 * Closed shapes only: 6-digit hex colours, a radius of 0 to 24 px, one of two font stacks.
 * The frame drops a theme it cannot read and keeps its default look.
 */
interface PayCardTheme {
    accentColor?: string;
    textColor?: string;
    mutedTextColor?: string;
    borderColor?: string;
    borderRadiusPx?: number;
    fontStack?: "sans" | "serif";
}
/** Font families kismet.travel serves inside the frame (kismet.travel `lib/embed/pay-card-appearance.ts`). */
type PayCardFontName = "inter" | "montserrat" | "fraunces" | "crimson-pro" | "system-sans" | "system-serif";
/**
 * The frame's appearance, version 1 (kismet.travel `docs/handoffs/136a-frame-appearance.md`).
 * Named values only, like Stripe Elements' `appearance`: the frame checks every entry
 * and drops what it does not allow. Colours are `#rrggbb`; numbers are CSS pixels.
 */
interface PayCardAppearanceVariables {
    colorPrimary?: string;
    colorText?: string;
    colorTextSecondary?: string;
    colorBackground?: string;
    colorBorder?: string;
    colorDanger?: string;
    fontFamily?: PayCardFontName;
    /** 13 to 18. */
    fontSizeBase?: number;
    /** 0 to 24. */
    borderRadius?: number;
    /** 2 to 6; field padding scales from it. */
    spacingUnit?: number;
}
type PayCardRuleSelector = ".Label" | ".Input" | ".Input:focus" | ".Input--invalid" | ".Help" | ".Terms" | ".Error";
interface PayCardRule {
    color?: string;
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    fontSize?: number;
    fontWeight?: 400 | 500 | 600 | 700;
    letterSpacing?: number;
    lineHeight?: number;
    textTransform?: "none" | "uppercase";
    paddingBlock?: number;
    paddingInline?: number;
}
interface PayCardAppearance {
    version: 1;
    variables?: PayCardAppearanceVariables;
    rules?: Partial<Record<PayCardRuleSelector, PayCardRule>>;
}

/**
 * GuestCheckoutCardFrame: the "Payment" box (Linear KIS-23585, "Build order"
 * part 2). It holds NO card form. It loads one script from Kismet's origin and
 * asks it to frame Kismet's card page. The card and the billing address are
 * typed inside that frame and never reach this bundle or the host site.
 *
 * Client-only: the script and the frame are created inside useEffect, so this
 * is hydration-safe and cannot run during a server render.
 */

interface GuestCheckoutCardFrameHandle {
    /** Rejects with GuestCheckoutCardNotReadyError when nothing was sent. */
    submit: (details: PayCardSubmitDetails) => Promise<PayCardSubmitResult>;
}

/**
 * The payment rail a checkout can really mount, and the contract between
 * `GuestCheckout` and the processor rails (Linear KIS-23602).
 *
 * Fixtures' main entry ships NO processor code (Stripe, Kismet Pay, GuestyPay):
 * `bin/check-public-boundary.mjs` enforces it. A site that sells through one of
 * those three rails imports `GuestCheckoutProcessorRail` from
 * `@kismet-tech/fixtures/guest-checkout-processor-rails` and passes it to
 * `GuestCheckout` as `processorRail`. The Kismet card frame needs nothing.
 * This file is types and one pure function: safe for the main entry.
 */

/** A processor rail with the publishable values it needs, checked once. */
type MountableProcessorRail = {
    rail: "kismet-pay";
    kismetPay: NonNullable<GuestCheckoutPaymentRailConfig["kismetPay"]>;
} | {
    rail: "stripe";
    stripe: NonNullable<GuestCheckoutPaymentRailConfig["stripe"]>;
} | {
    rail: "guesty-pay";
    guestyPay: NonNullable<GuestCheckoutPaymentRailConfig["guestyPay"]>;
};
type MountablePaymentRail = {
    rail: "kismet-card-frame";
} | MountableProcessorRail;
interface GuestCheckoutProcessorRailProps {
    mountableRail: MountableProcessorRail;
    quote: GuestCheckoutQuote;
    adapter: GuestCheckoutAdapter;
    /** The stay and choices the shown quote was priced for; a token rail hands them to the host's `book`. */
    selection: GuestCheckoutSelection;
    vacationRentalSlug: string;
    /** The promo code the shown quote applied, if any. */
    appliedPromoCode?: string;
    /** The site's look for the processor's card form. Read once at mount. */
    processorFormTheme?: ProcessorFormTheme;
    onCardValidityChange: (cardIsValid: boolean) => void;
}
/** What a site passes to `GuestCheckout` as `processorRail`. */
type GuestCheckoutProcessorRailComponent = ForwardRefExoticComponent<GuestCheckoutProcessorRailProps & RefAttributes<GuestCheckoutCardFrameHandle>>;

type Listener<T> = (value: T) => void;
interface SubscribeOptions {
    /**
     * Replay the current cached value to the listener synchronously on attach
     * (BehaviorSubject). Defaults to true — this IS the mount-order-race fix.
     * React hooks pass false because useSyncExternalStore reads the current value
     * via getSnapshot itself.
     */
    replay?: boolean;
}
/**
 * A flat path → cell registry. Paths from any namespace live in one Store, so a
 * read of `'kismet/search-results::state.properties'` resolves regardless of which
 * Element wrote it — that's the cross-namespace access the contract relies on.
 */
declare class Store {
    private cells;
    private notifying;
    private clearCount;
    private cell;
    /** Current cached value at `path`, or undefined if never written. */
    read<T = unknown>(path: string): T | undefined;
    /** True once any value (including null) has been written to `path`. */
    has(path: string): boolean;
    /** Write `value` at `path` and synchronously notify all subscribers. */
    write<T = unknown>(path: string, value: T): void;
    /**
     * Subscribe to writes at `path`. Returns an unsubscribe fn. By default replays
     * the current cached value immediately (last-value cache), so a late subscriber
     * is never starved of an already-published value.
     */
    subscribe<T = unknown>(path: string, listener: Listener<T>, options?: SubscribeOptions): () => void;
    /**
     * How many subscribers `path` has right now. A publisher reads it right after a write
     * to say when nothing on the page subscribes (KIS-20649: a missing subscriber is loud).
     */
    listenerCount(path: string): number;
    /** Drop all cells + listeners. Test isolation only. */
    clear(): void;
    /**
     * How many times `clear()` ran. A long-lived page-level subscriber (the stay URL mirror)
     * compares it to notice its listeners were dropped and re-attach.
     */
    get generation(): number;
}
declare global {
    interface Window {
        __KISMET_STORE__?: Store;
    }
}

/**
 * Command primitive — owner-handles, anyone-sends.
 *
 * `command<P>(owner, name)` returns a handle where the OWNER registers `.handle(h)`
 * (exactly one handler — double-registration THROWS) and any element calls `.send(p)`
 * to invoke it.
 *
 * CROSS-BUNDLE: the handler registry lives on `window.__KISMET_COMMANDS__` (a Map
 * keyed by eventName), shared across all bundles — so a `.send()` in PropertyCard's
 * bundle reaches the `.handle()` in PropertySheet's bundle. Same pattern as the
 * shared Store for state.
 *
 * Command names are deterministic: `kismet:<owner>:<name>`.
 */
declare global {
    interface Window {
        __KISMET_COMMANDS__?: Map<string, ((payload: unknown) => void) | null>;
    }
}

export { type PrivateCheckoutGuest as $, type GuestCheckoutPaymentRailConfig as A, type BookableProductCardData as B, type GuestCheckoutPetOffer as C, type GuestCheckoutProcessorRailComponent as D, EMPTY_GUEST_CHECKOUT_ADDRESS as E, type GuestCheckoutProcessorRailProps as F, GUEST_CHECKOUT_PAYMENT_RAILS as G, type GuestCheckoutProperty as H, type GuestCheckoutQuote as I, type GuestCheckoutQuoteEvidence as J, type GuestCheckoutQuoteLine as K, type GuestCheckoutQuoteResult as L, type GuestCheckoutRatePlanOption as M, type GuestCheckoutSelection as N, type GuestCheckoutStatus as O, type GuestCheckoutStayIntent as P, type MountablePaymentRail as Q, type MountableProcessorRail as R, type PayCardAppearance as S, type PayCardAppearanceVariables as T, type PayCardFontName as U, type PayCardRule as V, type PayCardRuleSelector as W, type PayCardTheme as X, type PrivateCheckoutAdapter as Y, type PrivateCheckoutBrand as Z, type PrivateCheckoutDetails as _, type BookableProductCardDataByType as a, type PrivateCheckoutQuote as a0, type PrivateCheckoutStatus as a1, type PrivateCheckoutStay as a2, type PrivateCheckoutSubmission as a3, type PrivateCheckoutView as a4, type VacationRentalCardData as a5, type VacationRentalDetailData as a6, guestAddressProblem as a7, guestCheckoutPageStateFromQuoteResult as a8, nightsBetween as a9, validGuestCheckoutQuote as aa, type BookableProductCoreCardData as b, type BookableProductDetailData as c, type BookableProductGoodForData as d, type BookableProductManagerData as e, type BookableProductTypeName as f, GUEST_CHECKOUT_SUBMIT_LOCKED_PAGE_STATES as g, type GuestCheckoutAdapter as h, type GuestCheckoutBookingRequest as i, type GuestCheckoutBrand as j, type GuestCheckoutCardFrameConfig as k, type GuestCheckoutCardFrameHandle as l, type GuestCheckoutChoices as m, type GuestCheckoutConsent as n, type GuestCheckoutEmit as o, type GuestCheckoutEmitEventName as p, type GuestCheckoutEmitPayload as q, type GuestCheckoutGuestAddress as r, type GuestCheckoutGuestDetails as s, type GuestCheckoutInitialView as t, type GuestCheckoutInsuranceOffer as u, type GuestCheckoutInsurancePlan as v, type GuestCheckoutOutcome as w, type GuestCheckoutPageState as x, type GuestCheckoutPayment as y, type GuestCheckoutPaymentRail as z };
