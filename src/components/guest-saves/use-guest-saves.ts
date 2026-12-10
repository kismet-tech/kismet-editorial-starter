'use client';

/**
 * One guest saves store per collection for the whole page (KIS-20211).
 * Reference: Kismet-SDK docs/guides/client.md "Hearts (saves) before and after
 * sign-in" and the guest-account-and-saves recipe. Fixtures card hearts, the
 * account view and any count read this store, so a signed-in heart is a guest
 * save and the account list shows it at once.
 */
import { useMemo, useSyncExternalStore } from 'react';
import {
    createGuestSavesStore,
    createKismetGuestBrowserClient,
    type GuestSavesStore,
} from '@kismet-tech/sdk/react';

const guestSavesStoresByCollectionSlug = new Map<string, GuestSavesStore>();

export function guestSavesStoreForCollection(collectionSlug: string): GuestSavesStore {
    const existingGuestSavesStore = guestSavesStoresByCollectionSlug.get(collectionSlug);
    if (existingGuestSavesStore) return existingGuestSavesStore;
    const createdGuestSavesStore = createGuestSavesStore({
        signedOutHearts: 'keep-on-device',
        collectionSlug,
        guestClient: createKismetGuestBrowserClient(),
    });
    guestSavesStoresByCollectionSlug.set(collectionSlug, createdGuestSavesStore);
    return createdGuestSavesStore;
}

export function useGuestSaves(collectionSlug: string) {
    const guestSavesStore = useMemo(
        () => guestSavesStoreForCollection(collectionSlug),
        [collectionSlug]
    );
    const guestSavesSnapshot = useSyncExternalStore(
        guestSavesStore.subscribe,
        guestSavesStore.getSnapshot,
        guestSavesStore.getSnapshot
    );
    return { guestSavesStore, guestSavesSnapshot };
}
