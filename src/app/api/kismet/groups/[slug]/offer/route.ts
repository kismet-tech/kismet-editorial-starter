import { env } from '@/env';
import type { GuestSelf } from '@kismet-tech/sdk/contracts';
import { isKismetGuestAuthConfigured, kismetAuth } from '@/lib/kismet/auth';
import { kismetDataConfig } from '@/lib/kismet/config';
import { getBookableProductGroup, listGroupMembers } from '@/lib/kismet/data';
import { eligibleLineAwards, linePerkId, readLineOffer } from '@/lib/kismet/line-award';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store', Vary: 'Cookie', 'Referrer-Policy': 'no-referrer' };
const reply = (offer: ReturnType<typeof readLineOffer>, status = 200) => Response.json({ offer }, { status, headers });

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
    const { apiKey, baseUrl, mode } = kismetDataConfig;
    if (mode !== 'live' || !env.KISMET_LINE_OFFERS || !isKismetGuestAuthConfigured()) return reply(null);
    try {
        const group = await getBookableProductGroup((await context.params).slug);
        if (!group) return reply(null, 404);
        const collection = group.collection.slug;
        const perk = linePerkId(env.KISMET_LINE_OFFERS, collection, group.id);
        if (!perk) return reply(null);
        const session = await kismetAuth(request).me(request);
        if (!session.ok) return reply(null, session.status);
        const self: GuestSelf = await session.json();
        const products = await listGroupMembers({ group: group.slug });
        const awards = eligibleLineAwards(self, perk, new Set(products.map(product => product.id)), Date.now());
        const environment = apiKey?.startsWith('kismet_sk_live_') ? 'LIVE' : 'TEST';
        for (const award of awards) {
            const response = await fetch(baseUrl + '/public/award-pages/' + encodeURIComponent(award.id), {
                cache: 'no-store', redirect: 'error',
            });
            if (response.status === 404) continue;
            if (!response.ok) return reply(null, 502);
            const offer = readLineOffer(await response.json(), award.id, collection, environment,
                new Set(award.propertyIds).size, Date.now());
            if (offer) return reply(env.KISMET_BOOKING_MODE === 'TEST' ? { ...offer, href: null } : offer);
        }
        return reply(null);
    } catch {
        return reply(null, 503);
    }
}
