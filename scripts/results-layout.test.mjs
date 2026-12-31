import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutRefresh } from '../src/lib/results-layout.ts';

test('a fragment-only layout switch cannot recursively enter navigation', () => {
    for (const map of [false, true]) {
        let reloads = 0;
        const browser = {
            location: { href: 'https://example.org/properties?guests=4', reload() { reloads++; } },
            history: { state: { retained: true }, replaceState(state, _, href) {
                assert.equal(state, this.state);
                browser.location.href = href;
                change();
            } },
        };
        const change = layoutRefresh(map, browser);
        if (map) browser.location.href += '&layout=map';
        change();
        assert.equal(reloads, 0);
        browser.location.href = 'https://example.org/properties?guests=4' + (map ? '&sheet=x&resultsPage=2&resultsCursor=y' : '&layout=map');
        change();
        change();
        assert.equal(reloads, 1);
        assert.equal(browser.location.href, 'https://example.org/properties?guests=4' + (map ? '' : '&layout=map') + '#rental-results');
    }
});
