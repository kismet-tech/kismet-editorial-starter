// A scope is an opaque UI generation, never a token. Rotate on identity,
// collection, environment or recognition changes, including "Not you?".
export type Stay = {
    property: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    pets?: number;
};
export type RateIntent = { intent: Stay; rateKey: string };
export type ScopedRate = { scope: string; property: string; label: string } & (
    | { state: 'discoverable' }
    | { state: 'verify' | 'unavailable'; intent: Stay; rateKey: string }
    | {
          state: 'priced';
          intent: Stay;
          rateKey: string;
          expiresAt: string;
          // Both amounts must be supplied on the same basis by the server.
          currency: string;
          unit: 'night' | 'stay';
          adjustedMinor: number;
          publicMinor?: number;
      }
);

export function sameStay(a: Stay, b: Stay) {
    const pets = a.pets ?? 0;
    return (
        Number.isInteger(pets) &&
        pets >= 0 &&
        pets <= 10 &&
        pets === (b.pets ?? 0) &&
        a.property === b.property &&
        a.checkIn === b.checkIn &&
        a.checkOut === b.checkOut &&
        a.guests === b.guests
    );
}

export function visibleRate(
    rate: ScopedRate | undefined,
    scope: string | null,
    property: string,
    stay: Stay | undefined,
    now: number | (() => number)
) {
    if (!scope || !rate || scope !== rate.scope || property !== rate.property) return;
    if (rate.state === 'discoverable') return stay ? undefined : rate;
    if (!stay || stay.property !== property || !sameStay(stay, rate.intent) || !rate.rateKey)
        return;
    if (rate.state !== 'priced') return rate;
    if (
        !(Date.parse(rate.expiresAt) > (typeof now === 'function' ? now() : now)) ||
        !/^[A-Z]{3}$/.test(rate.currency) ||
        !Number.isSafeInteger(rate.adjustedMinor) ||
        rate.adjustedMinor < 0
    )
        return;
    return rate;
}

// Keep RateIntent in the site's existing sign-in flow. On return, resolve it
// against fresh server eligibility. A missing match must never fall through
// to standard checkout. Never use rateKey itself as the verified award ID.
export function privateSelection(
    request: RateIntent,
    current: Stay,
    scope: string | null,
    resolved: { scope: string; intent: Stay; rateKey: string; awardId: string } | null
) {
    if (
        !scope ||
        !resolved ||
        scope !== resolved.scope ||
        !resolved.awardId ||
        !request.rateKey ||
        request.rateKey !== resolved.rateKey ||
        !sameStay(request.intent, current) ||
        !sameStay(current, resolved.intent)
    )
        return null;
    return { intent: current, awardId: resolved.awardId };
}
