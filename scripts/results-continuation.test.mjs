import assert from 'node:assert/strict';
import test from 'node:test';
import { readResults } from '../src/lib/read-results.ts';

test('first render reads only one page and the next link resumes the same search', async () => {
    const calls = [];
    const read = async (cursor) => {
        calls.push(cursor);
        const data = Array.from({ length: cursor ? 1 : 24 }, (_, i) => ({
            id: String(cursor ? 24 : i),
        }));
        return { data, page: { nextCursor: cursor ? null : 'page+2/=' } };
    };
    const first = await readResults(read, { group: 'beach' }, false);
    assert.deepEqual(calls, [undefined]);
    assert.equal(first.data.length, 24);
    const query = Object.fromEntries(new URL(first.next, 'https://example.com').searchParams);
    assert.equal(query.group, 'beach');
    const last = await readResults(read, query, false);
    assert.deepEqual(calls, [undefined, 'page+2/=']);
    assert.deepEqual(last.data, [{ id: '24' }]);
    assert.equal(last.first, '/properties?group=beach');
    assert.equal(last.next, null);
    const all = await readResults(read, query, true);
    assert.equal(all.data.length, 25);
    assert.deepEqual(calls.slice(2), [undefined, 'page+2/=']);
});
test('a looping cursor or a failed second read never looks like complete inventory', async () => {
    await assert.rejects(
        readResults(async () => ({ data: [], page: { nextCursor: 'again' } }), {}, true),
        /continuation/
    );
    await assert.rejects(
        readResults(
            async (cursor) => {
                if (cursor) throw new Error('read failed');
                return { data: [{ id: 'a' }], page: { nextCursor: 'more' } };
            },
            {},
            true
        ),
        /read failed/
    );
});

test('home 51 remains reachable once in browse and through a global dated sort', async () => {
    const homes = Array.from({ length: 51 }, (_, i) => ({
        id: String(i + 1),
        slug: 'home-' + (i + 1),
    }));
    function reader(limit) {
        return async (cursor) => {
            const offset = Number(cursor ?? 0);
            return {
                data: homes.slice(offset, offset + limit),
                page: { nextCursor: offset + limit < homes.length ? String(offset + limit) : null },
            };
        };
    }
    const found = [];
    let query = { sort: 'featured' };
    for (let i = 0; i < 3; i++) {
        const page = await readResults(reader(24), query, false);
        found.push(...page.data);
        if (!page.next) break;
        query = Object.fromEntries(new URL(page.next, 'https://example.com').searchParams);
    }
    assert.deepEqual(found, homes);
    const all = await readResults(reader(50), query, true);
    const { pageOfResults } = await import('../src/lib/results-page-window.ts');
    const ranked = [...all.data].reverse();
    assert.equal(pageOfResults(ranked, [], {}).matches[0].id, '51');
    assert.equal(
        pageOfResults(
            ranked.filter((home) => home.id === '51'),
            [],
            {}
        ).matches.length,
        1
    );
});
