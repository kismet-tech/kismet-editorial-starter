/** Server-only window over the complete authorized, filtered and ordered search.
 * This site has filters beyond the API cursor contract. Never page before those
 * filters or compute full-scope map membership from a page of cards.
 */
type Search = Record<string, string | string[] | undefined>;
export const RESULTS_PAGE_SIZE = 24;

export function pageOfResults<T extends { readonly id: string; readonly slug: string }>(
    matches: readonly T[],
    misses: readonly T[],
    query: Search
) {
    const params = new URLSearchParams();
    for (const [key, values] of Object.entries(query)) {
        if (key === 'resultsCursor' || key === 'resultsPage' || key === 'sheet') continue;
        for (const value of [values].flat()) if (value !== undefined) params.append(key, value);
    }
    const all = [...matches, ...misses];
    const map = params.get('layout') === 'map';
    const size = map ? Math.max(1, all.length) : RESULTS_PAGE_SIZE;
    const pages = Math.max(1, Math.ceil(all.length / size));
    const requested =
        typeof query.resultsPage === 'string' && /^[1-9]\d*$/.test(query.resultsPage)
            ? Number(query.resultsPage)
            : 1;
    const selected = query.sheet ? all.findIndex((home) => home.slug === query.sheet) : -1;
    const number =
        selected >= 0 ? Math.floor(selected / size) + 1 : requested <= pages ? requested : 1;
    const start = (number - 1) * size;
    const rows = all.slice(start, start + size);
    const matchCount = Math.max(0, Math.min(rows.length, matches.length - start));
    const ids = new Set(rows.map((row) => row.id));
    function href(page: number) {
        const next = new URLSearchParams(params);
        if (page > 1) next.set('resultsPage', String(page));
        return '/properties' + (next.size ? '?' + next.toString() : '') + '#rental-results';
    }
    return {
        matches: rows.slice(0, matchCount),
        misses: rows.slice(matchCount),
        rows,
        prices<A extends { readonly id: string }>(data: readonly A[]) {
            return data.filter((row) => ids.has(row.id));
        },
        nav: {
            number,
            pages,
            map,
            matches: matches.length,
            previous: number > 1 ? href(number - 1) : null,
            next: number < pages ? href(number + 1) : null,
        },
    };
}
