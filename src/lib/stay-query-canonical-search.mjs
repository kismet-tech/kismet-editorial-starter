/**
 * Server-side canonicalization of the /properties stay query (Linear KIS-17939).
 *
 * A native form submission that wins the hydration race (slow CI runner,
 * JavaScript disabled, a guest on a slow connection) sends every named
 * SearchPanel input — including the empty `group=` and `pets=` — to the
 * form action `/properties/`. The raw query then differs from the canonical
 * `stayQueryToSearchParams` form, and the SDK's search-roundtrip check
 * requires exactly the canonical keys on the destination URL. The results
 * page compares the raw query against its canonical form and redirects to
 * the canonical URL before any data fetch.
 *
 * Pure module on purpose: no SDK import, so the node --test suite exercises
 * it directly (scripts/stay-query-canonical-search.test.mjs). The typed SDK
 * composition lives in src/lib/stay-query.ts.
 */

/**
 * Flatten Next.js App Router `searchParams` into URLSearchParams entries.
 * A string value becomes one entry; an array value one entry per occurrence,
 * so a repeated canonical key can never masquerade as the canonical
 * single-key form and always triggers the canonicalizing redirect.
 */
export function stayQueryParameterEntries(pageSearchParameters) {
    const flattenedParameterEntries = [];
    for (const [parameterKey, parameterValue] of Object.entries(pageSearchParameters ?? {})) {
        if (parameterValue === undefined) continue;
        if (Array.isArray(parameterValue)) {
            for (const singleParameterValue of parameterValue) {
                flattenedParameterEntries.push([parameterKey, singleParameterValue]);
            }
        } else {
            flattenedParameterEntries.push([parameterKey, parameterValue]);
        }
    }
    return flattenedParameterEntries;
}

/**
 * The redirect target that canonicalizes the raw query, or null when the raw
 * query already IS the canonical form. `canonicalStaySearch` is the
 * `stayQueryToSearchParams` serialization of the raw query's parse ("" when
 * the canonical stay query is empty, meaning the bare /properties URL).
 */
export function canonicalStayQueryRedirectTarget(pageSearchParameters, canonicalStaySearch) {
    const rawStaySearch = new URLSearchParams(
        stayQueryParameterEntries(pageSearchParameters)
    ).toString();
    if (rawStaySearch === canonicalStaySearch) return null;
    return canonicalStaySearch ? `/properties?${canonicalStaySearch}` : '/properties';
}
