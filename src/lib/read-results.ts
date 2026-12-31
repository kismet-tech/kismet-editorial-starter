// Server component only. Ordinary browse needs one API page. A global map,
// a host-ranked search or dated sort must see the full eligible scope.
export async function readResults<T extends { id: string }>(
    read: (cursor?: string) => Promise<{ data: T[]; page: { nextCursor: string | null } }>,
    query: Record<string, string | string[] | undefined>,
    fullScope: boolean
) {
    const supplied = typeof query.resultsCursor === 'string' ? query.resultsCursor : undefined;
    let cursor = fullScope ? undefined : supplied;
    const seen = new Set<string>();
    const rows = new Map<string, T>();
    do {
        if (cursor) seen.add(cursor);
        const page = await read(cursor);
        for (const row of page.data) if (!rows.has(row.id)) rows.set(row.id, row);
        const next = page.page.nextCursor;
        if (next !== null && (!next || seen.has(next)))
            throw new Error('Invalid catalog continuation');
        if (!fullScope) {
            const params = new URLSearchParams();
            for (const [key, values] of Object.entries(query)) {
                if (['resultsCursor', 'sheet', 'resultsPage'].includes(key)) continue;
                for (const value of [values].flat()) if (value) params.append(key, value);
            }
            const first = '/properties' + (params.size ? '?' + params : '');
            if (next) params.set('resultsCursor', next);
            return {
                data: [...rows.values()],
                first: supplied ? first : null,
                next: next ? '/properties?' + params : null,
            };
        }
        cursor = next ?? undefined;
    } while (cursor);
    return { data: [...rows.values()], first: null, next: null };
}
