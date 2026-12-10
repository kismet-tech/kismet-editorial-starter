'use client';

import { PrivateRate } from './private-rate';
import { sameStay, type Stay } from './private-stay';
import { ProductCard, type ProductCardContent } from './product-card';
import type { MemberRateData } from './member-rate';
import type { ComponentProps } from 'react';

type Selection = { window: { start: string; end: string }; party: number; pets?: number };
type OfferPreview = {
    selection: Selection;
    state: 'available' | 'unavailable';
    label: string;
};
type BookableProductCardProps = Omit<ComponentProps<typeof ProductCard>, 'product'> & {
    product: Omit<ProductCardContent, 'memberRate'>;
    memberRate?:
        | Extract<MemberRateData, { state: 'discoverable' }>
        | (Extract<MemberRateData, { state: 'priced' }> & { intent: Stay; scope: string });
    memberScope?: string | null;
    selection?: Selection;
    privateRate?: Omit<ComponentProps<typeof PrivateRate>, 'stay' | 'property' | 'onChoose'>;
    offer?: OfferPreview;
    selectWindowLabel?: string;
    checkOfferLabel?: string;
};

export function BookableProductCard({
    selection,
    memberRate,
    memberScope,
    privateRate,
    offer,
    selectWindowLabel = 'Choose dates to see availability.',
    checkOfferLabel = 'Check availability for this selection.',
    footer,
    ...card
}: BookableProductCardProps) {
    function toStay({ window, party, pets }: Selection): Stay {
        return {
            property: card.product.id,
            checkIn: window.start,
            checkOut: window.end,
            guests: party,
            pets,
        };
    }
    const stay = selection && toStay(selection);
    const matching = stay && offer && sameStay(stay, toStay(offer.selection)) ? offer : undefined;
    const visibleMemberRate =
        memberRate?.state === 'discoverable' ||
        (memberRate?.state === 'priced' &&
            Boolean(memberScope) &&
            memberScope === memberRate.scope &&
            stay &&
            matching?.state === 'available' &&
            sameStay(stay, memberRate.intent))
            ? memberRate
            : undefined;
    return (
        <ProductCard
            {...card}
            product={{ ...card.product, memberRate: visibleMemberRate }}
            footer={
                <>
                    <p aria-live="polite" data-availability={matching?.state}>
                        {matching?.label ?? (selection ? checkOfferLabel : selectWindowLabel)}
                    </p>
                    {privateRate && (!selection || matching?.state === 'available') && (
                        <PrivateRate
                            {...privateRate}
                            showComparison={privateRate.showComparison ?? card.showComparison}
                            property={card.product.id}
                            stay={stay}
                        />
                    )}
                    {footer}
                </>
            }
        />
    );
}
