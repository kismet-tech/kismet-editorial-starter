'use client';

/**
 * Mounts the SDK guest-journey actions ONCE for the whole site (Linear
 * KIS-21552; SDK KIS-21510/#494). Provider-level registration: the layout
 * wraps every page, so every page exposes the same WebMCP tool list for its
 * state — the human controls and the WebMCP agent drive the exact same
 * dispatcher (`defaultKismetActionDispatcher`).
 *
 * Ports (SDK GuestJourneyPorts): the stay store defaults to the page's one
 * address-bar stay store; quotes go through the same host-configured checkout
 * authority the /checkout route uses; the checkout handoff names this site's
 * canonical origin and /checkout route; saves reuse the one guest-saves store
 * the Fixtures hearts use. No port here completes a booking: checkout.handoff
 * only returns the URL a human opens and confirms.
 */
import { useEffect } from 'react';
import type { ConfiguredCheckoutMode } from '@kismet-tech/sdk/contracts';
import { createConfiguredCheckoutFixtureAuthority } from '@kismet-tech/sdk/contracts';
import { defaultKismetActionDispatcher, registerGuestJourneyActions } from '@kismet-tech/sdk';
import { guestSavesStoreForCollection } from '@/components/guest-saves/use-guest-saves';

export interface GuestJourneyToolsBridgeProps {
    /** The site's canonical origin; the checkout handoff target. */
    readonly checkoutOrigin: string;
    /** Which checkout authority answers quotes (mirrors the /checkout route). */
    readonly checkoutMode: ConfiguredCheckoutMode;
    /** The tracker collection; absent for sample data (saves stay unavailable). */
    readonly collectionSlug?: string;
}

export function GuestJourneyToolsBridge({
    checkoutOrigin,
    checkoutMode,
    collectionSlug,
}: GuestJourneyToolsBridgeProps) {
    // Installed inside the effect and disposed on unmount (the canonical
    // GuestSavesBridge pattern): a registration is a global dispatcher side
    // effect, so it must never run during render — a discarded concurrent
    // render or a StrictMode dev double-render would orphan a live
    // registration with stale ports.
    useEffect(() => {
        const guestSavesStore = collectionSlug
            ? guestSavesStoreForCollection(collectionSlug)
            : null;
        const disposeJourneyRegistration = registerGuestJourneyActions(
            {
                checkoutAuthority: createConfiguredCheckoutFixtureAuthority(checkoutMode),
                checkoutHandoff: { origin: checkoutOrigin, checkoutPath: '/checkout' },
                ...(guestSavesStore
                    ? {
                          saves: {
                              save: (vacationRentalSlug: string) =>
                                  guestSavesStore.save(vacationRentalSlug),
                              remove: (vacationRentalSlug: string) =>
                                  guestSavesStore.remove(vacationRentalSlug),
                              isSaved: (vacationRentalSlug: string) =>
                                  guestSavesStore.isSaved(vacationRentalSlug),
                          },
                      }
                    : {}),
            },
            defaultKismetActionDispatcher
        );
        return disposeJourneyRegistration;
    }, [checkoutMode, checkoutOrigin, collectionSlug]);

    return null;
}
