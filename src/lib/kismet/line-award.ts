import type { GuestSelf } from '@kismet-tech/sdk/contracts';

export function linePerkId(settings: string | undefined, collection: string, lineId: string): string | undefined {
    if (!settings) return;
    let mapping;
    try {
        mapping = JSON.parse(settings);
    } catch {
        return undefined;
    }
    const value = mapping?.[collection]?.[lineId];
    return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export function eligibleLineAwards(self: GuestSelf, perkId: string, homes: Set<string>, now: number) {
    return (self.entitlements ?? []).filter(award =>
        award.kind === 'booking_discount' && award.perkId === perkId &&
        award.state === 'awarded' && Date.parse(award.expiresAt) > now &&
        award.redemption?.checkout === 'kismet' && award.redemption.singleUse &&
        award.propertyIds.length > 0 && award.propertyIds.every(id => homes.has(id))
    ).sort((a, b) => Date.parse(b.awardedAt) - Date.parse(a.awardedAt));
}

type AwardPage = {
    awardId: string;
    environment: 'TEST' | 'LIVE';
    collection: { slug: string; primaryDomain: string | null; pagePrefix: string | null; pageUrl: string | null };
    award: { name: string; valueText: string; state: string; expiresAt: string; conditionsText: string;
        termsNote: string | null; bookBy: { text: string }; scope: { kind: string; productCount: number } };
};

export type LineOffer = { name: string; value: string; conditions: string; bookBy: string; note: string | null;
    expiresAt: string; href: string | null };

export function readLineOffer(page: AwardPage, awardId: string, collection: string,
    environment: 'LIVE' | 'TEST', propertyCount: number, now: number): LineOffer | null {
    if (page.awardId !== awardId || page.environment !== environment || page.collection?.slug !== collection)
        return null;
    const award = page.award;
    if (award?.state !== 'available' || !(Date.parse(award.expiresAt) > now) ||
        award.scope?.kind !== 'products' || award.scope.productCount !== propertyCount) return null;
    const { pageUrl, primaryDomain, pagePrefix } = page.collection;
    let href: string | null = null;
    if (environment === 'LIVE' && pageUrl && primaryDomain && pagePrefix) {
        const url = new URL(pageUrl);
        if (url.protocol === 'https:' && url.host === primaryDomain && !url.username && !url.password &&
            !url.search && !url.hash && url.pathname === pagePrefix + '/' + awardId) href = url.href;
    }
    return { name: award.name, value: award.valueText, conditions: award.conditionsText,
        note: award.termsNote, bookBy: award.bookBy.text, expiresAt: award.expiresAt, href };
}
