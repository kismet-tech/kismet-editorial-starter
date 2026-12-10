import React__default from 'react';
import { F as GuestCheckoutProcessorRailProps, l as GuestCheckoutCardFrameHandle, I as GuestCheckoutQuote, K as GuestCheckoutQuoteLine } from './command-_M4cJCSW.cjs';
import { z } from 'zod';

/**
 * GuestCheckoutProcessorRail: the Stripe, Kismet Pay and GuestyPay card forms
 * for `GuestCheckout` (Linear KIS-23602: "It needs to handle everything").
 *
 * NOT in Fixtures' main entry: it ships from
 * `@kismet-tech/fixtures/guest-checkout-processor-rails`, so a site that does
 * not sell through these rails never downloads a processor script.
 *
 * Pattern reduction: the three forms are the SAME components today's checkout
 * uses (`packages/elements/src/elements/checkout-panel/components/`). This file
 * only gives them the card frame's one handle.
 *
 * - `kismet-pay`: `KismetPayCheckoutPanel`. It owns prepare and confirm and books.
 * - `stripe`, `guesty-pay`: token rails. The form gives a processor token; the
 *   host adapter's `book` posts the booking ONCE. No card value leaves the
 *   processor's own frame.
 */

declare const GuestCheckoutProcessorRail: React__default.ForwardRefExoticComponent<GuestCheckoutProcessorRailProps & React__default.RefAttributes<GuestCheckoutCardFrameHandle>>;

declare const TravelCoverageOptionSchema: z.ZodObject<{
    feeId: z.ZodString;
    type: z.ZodEnum<["BASIC", "EXTENDED"]>;
    name: z.ZodString;
    amount: z.ZodNumber;
    currency: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    type: "BASIC" | "EXTENDED";
    name: string;
    currency: string;
    feeId: string;
    amount: number;
    description?: string | null | undefined;
}, {
    type: "BASIC" | "EXTENDED";
    name: string;
    currency: string;
    feeId: string;
    amount: number;
    description?: string | null | undefined;
}>;
type TravelCoverageOption = z.infer<typeof TravelCoverageOptionSchema>;

interface PaymentScheduleEntry {
    type: string;
    amount: number;
    whenContext: string;
    after?: number;
    date?: string;
}
interface QuoteResponse {
    bookingEnabled?: boolean;
    quoteId: string;
    listingId: string;
    guestyProviderId: string;
    vrSlug: string;
    vrName: string;
    checkIn: string;
    checkOut: string;
    guestsCount: number;
    expiresAt: string;
    ratePlanId: string;
    ratePlans: Array<{
        id: string;
        name: string;
        cancellationPolicy?: string | null;
        cancellation?: {
            policy: string;
            feePercent: number | null;
            description: string;
            freeCancellationBefore: string | null;
            isCustom: boolean;
        } | null;
        pricing: {
            currency: string;
            fareAccommodation: number;
            fareCleaning: number;
            totalFees: number;
            subTotalPrice: number;
            totalTaxes: number;
            hostPayout: number;
            invoiceItems: Array<{
                title: string;
                amount: number;
                currency?: string;
                type?: string;
                normalType?: string;
                adjustableBy?: 'pets';
                /** Guesty puts the coupon CODE here for DISCOUNT/'CO' items — guest-facing. */
                description?: string | null;
            }>;
        } | null;
        days: Array<{
            date: string;
            price: number;
            currency?: string;
        }>;
    }>;
    pricing: QuoteResponse['ratePlans'][number]['pricing'];
    cancellation: {
        policy: string;
        feePercent: number | null;
        description: string;
        freeCancellationBefore: string | null;
        isCustom: boolean;
    } | null;
    paymentSchedule: {
        payments: PaymentScheduleEntry[];
        holds: unknown[];
    } | null;
    upsells?: Array<{
        identifier: string;
        name: string;
        amount: number;
        units: string;
        quantifier: string;
        oapiId: string;
        description: string | null;
        imageUrl: string | null;
    }>;
    petsAllowed?: boolean;
    /** KIS-20644: Guesty travel protection plans; absent when the stay is not eligible. */
    travelCoverage?: TravelCoverageOption[] | null;
    /** The operator's explicit-consent switch, resolved from checkout_panel fixture config. */
    requireExplicitConsent?: boolean;
    /**
     * The operator's policies, already resolved by infra's single cascade
     * (VR > COLLECTION > PMS). `url` is a bare Kismet path and must be absolutised
     * before a guest sees it — the panel renders on the client's own domain (A9).
     */
    effectivePolicies?: Array<{
        policyType: string;
        scope?: 'VR' | 'VRM' | 'PMS';
        title?: string;
        url: string;
    }>;
    /** KIS-22109: whose account takes the money. Only a quote made with a seller key has it. */
    payeeCollection?: {
        id: string;
        slug: string;
        name: string;
    };
    /** KIS-22109: why this seller cannot take payment for the room. The panel shows no payment form. */
    sellerRefusal?: string;
}

type CheckoutPanelInvoiceItem = NonNullable<QuoteResponse["pricing"]>["invoiceItems"][number];
/** The same groups today's `OrderSummary` makes, by the same PMS type codes. */
declare function quoteLineKindOfInvoiceItem(invoiceItem: CheckoutPanelInvoiceItem): GuestCheckoutQuoteLine["kind"];
declare function quoteLineFromInvoiceItem(invoiceItem: CheckoutPanelInvoiceItem): GuestCheckoutQuoteLine;
interface CheckoutPanelQuoteContext {
    /** Pets on the stay now (the stay URL's `pets`). */
    petCount?: number;
    /** The most pets the home takes. Today's checkout has no PMS field for it; the host states it. */
    maximumPets?: number;
    /** The travel coverage plan the guest chose (`travelCoverage[].feeId`), if any. */
    selectedTravelCoverageFeeId?: string | null;
    /** The insurer's name the site shows, for example "Red Sky". */
    travelCoverageProviderLabel?: string;
    /** The version the site records with each policy the guest agrees to. */
    policyVersion?: string;
}
/** `undefined` when the PMS gave no pricing (today's checkout shows no price then, too). */
declare function guestCheckoutQuoteFromCheckoutPanelQuote(checkoutPanelQuote: QuoteResponse, context?: CheckoutPanelQuoteContext): GuestCheckoutQuote | undefined;

export { type CheckoutPanelQuoteContext, GuestCheckoutProcessorRail, guestCheckoutQuoteFromCheckoutPanelQuote, quoteLineFromInvoiceItem, quoteLineKindOfInvoiceItem };
