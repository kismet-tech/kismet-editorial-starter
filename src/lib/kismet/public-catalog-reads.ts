// Compatibility copy for the starter's pinned SDK; replace with @kismet-tech/sdk/next after publication.
type CatalogPage<T> = { data: readonly T[]; page: { nextCursor?: string | null } };

/** Read a complete public catalog index. Cache the result per installation and resource family,
 * never per requested URL. Errors must propagate, not become cached not-found answers. */
export async function readCatalogPages<T>(
    read: (cursor?: string) => Promise<CatalogPage<T>>
): Promise<T[]> {
    const items: T[] = [];
    const cursors = new Set<string>();
    let cursor: string | undefined;
    do {
        const page = await read(cursor);
        items.push(...page.data);
        cursor = page.page.nextCursor ?? undefined;
        if (cursor && cursors.has(cursor)) throw new Error('Catalog cursor repeated');
        if (cursor) cursors.add(cursor);
    } while (cursor);
    return items;
}

export async function readPublishedSlugs(
    read: (cursor?: string) => Promise<CatalogPage<{ slug: string }>>
) {
    const pages = await readCatalogPages(async (cursor) => {
        const page = await read(cursor);
        return { data: page.data.map(({ slug }) => slug), page: page.page };
    });
    return [...new Set(pages)];
}

/** Calendar dates are inclusive; SSR needs only the first visible window. */
export function firstCalendarWindow(today = new Date()) {
    const start = today.toISOString().slice(0, 10);
    const end = new Date(start + 'T00:00:00Z');
    end.setUTCDate(end.getUTCDate() + 89);
    return { start, end: end.toISOString().slice(0, 10) };
}

/** Opt-in keeps older pickers, which load once for all navigation, working. */
export function requestedCalendarWindow(query: URLSearchParams, checkIn?: string) {
    if (query.get('window') !== '90') return undefined;
    const start = query.get('start') ?? checkIn;
    if (!start) return firstCalendarWindow();
    const date = new Date(start + 'T00:00:00Z');
    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(start) ||
        !Number.isFinite(date.valueOf()) ||
        date.toISOString().slice(0, 10) !== start
    )
        throw new RangeError('Invalid calendar start');
    return firstCalendarWindow(date);
}
