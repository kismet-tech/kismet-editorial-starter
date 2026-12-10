'use client';

/**
 * Connects Fixtures card hearts to the guest's Kismet saves (KIS-20211).
 * Mounted once in the root layout: installs window.KismetGuestAccount through
 * the SDK store, hydrates it, and marks it signed in when a guest session exists
 * (which also saves this device's signed-out hearts into the account once).
 */
import { useEffect, useMemo } from 'react';
import { createKismetGuestAuthBrowserClient } from '@kismet-tech/sdk/react';
import { guestSavesStoreForCollection } from './use-guest-saves';

export function GuestSavesBridge({ collectionSlug }: { collectionSlug: string }) {
    const guestAuthClient = useMemo(() => createKismetGuestAuthBrowserClient(), []);
    useEffect(() => {
        const guestSavesStore = guestSavesStoreForCollection(collectionSlug);
        const uninstallFixturesBridge = guestSavesStore.installFixturesBridge();
        let bridgeIsMounted = true;
        void (async () => {
            await guestSavesStore.hydrate();
            const guestSession = await guestAuthClient.session().catch(() => null);
            if (bridgeIsMounted && guestSession?.signedIn) await guestSavesStore.setSignedIn(true);
        })();
        return () => {
            bridgeIsMounted = false;
            uninstallFixturesBridge();
        };
    }, [collectionSlug, guestAuthClient]);
    return null;
}
