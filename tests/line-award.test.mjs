import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eligibleLineAwards, linePerkId, readLineOffer } from '../src/lib/kismet/line-award.ts';

const now = Date.parse('2026-12-01T12:00:00Z');
const expiresAt = '2027-03-01T12:00:00Z';
const award = { id: 'guest-award', perkId: 'winter', state: 'awarded', kind: 'booking_discount',
    propertyIds: ['cabin'], expiresAt, awardedAt: '2026-11-20T10:00:00Z',
    redemption: { checkout: 'kismet', singleUse: true, code: 'non-secret-test-code' } };
const homes = new Set(['cabin', 'chalet']);
const url = 'https://operator.example/member-offers/guest-award';
const page = { environment: 'LIVE', awardId: award.id,
    collection: { slug: 'operator', primaryDomain: 'operator.example', pagePrefix: '/member-offers', pageUrl: url },
    award: { name: 'Winter weekends', valueText: 'Two nights for the price of one', scope: { kind: 'products', productCount: 1 },
        state: 'available', expiresAt, conditionsText: 'Selected stays', bookBy: { text: 'Book by March 1' }, termsNote: null } };
const read = (value, mode = 'LIVE') => readLineOffer(value, award.id, 'operator', mode, 1, now);

test('binding uses collection and immutable Group id', () => {
    const mapping = JSON.stringify({ operator: { groupId: 'winter' } });
    assert.equal(linePerkId(mapping, 'operator', 'groupId'), 'winter');
    assert.equal(linePerkId(mapping, 'neighbor', 'groupId'), undefined);
});
test('only usable awards pinned inside this Line are eligible', () => {
    const match = a => eligibleLineAwards({ entitlements: [a] }, 'winter', homes, now).length;
    assert.equal(match(award), 1);
    for (const changes of [{ perkId: 'other' }, { state: 'redeemed' }, { redemption: null }, { expiresAt: '2026-10-01' },
        { propertyIds: [] }, { propertyIds: ['cabin', 'outside'] }]) assert.equal(match({ ...award, ...changes }), 0);
});
test('the public view selects issued terms and the approved handoff', () => {
    assert.equal(read(page).href, url);
    assert.equal(read(page).value, page.award.valueText);
    assert.equal(read({ ...page, environment: 'TEST' }, 'TEST').href, null);
    assert.equal(read({ ...page, collection: { ...page.collection, pageUrl: 'https://other.example/offer' } }).href, null);
    assert.equal(read({ ...page, awardId: 'other' }), null);
    assert.equal(read({ ...page, award: { ...page.award, state: 'reserved' } }), null);
    assert.equal(read({ ...page, environment: 'TEST' }), null);
});
