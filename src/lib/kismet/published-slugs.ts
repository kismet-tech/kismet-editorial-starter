import 'server-only';
import { unstable_cache } from 'next/cache';
import { createHash } from 'node:crypto';
import { kismetDataConfig as config } from './config';
import { getDataClient } from './data';
import { readPublishedSlugs } from './public-catalog-reads';

type Family = 'home' | 'group';
const scope = createHash('sha256')
    .update(JSON.stringify([config.mode, config.baseUrl, config.collection, config.apiKey]))
    .digest('hex');
const load = unstable_cache(
    async (family: Family) => {
        const c = await getDataClient();
        return readPublishedSlugs((cursor) =>
            family === 'home'
                ? c.vacationRental.list({ cursor, limit: 50 })
                : c.bookableProductGroup.list({ cursor, limit: 50 })
        );
    },
    ['public-route-slugs-v1', scope],
    { revalidate: 300 }
);
const pending = new Map<Family, Promise<string[]>>();
export async function isPublishedSlug(family: Family, slug: string) {
    const result = pending.get(family) ?? load(family).finally(() => pending.delete(family));
    pending.set(family, result);
    return (await result).includes(slug);
}
