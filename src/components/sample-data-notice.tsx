/** Tells a developer they are looking at sample data and how to show their own. Kismet-ubo8ij.9 */
'use client';

import { useSyncExternalStore } from 'react';
import {
    readSampleDataNoticeDismissed,
    writeSampleDataNoticeDismissed,
} from './sample-data-notice-storage.mjs';

const noticeDismissedEvent = 'kismet:sample-data-notice-dismissed';

function subscribeToNoticeDismissal(onDismissalChange: () => void) {
    globalThis.addEventListener?.(noticeDismissedEvent, onDismissalChange);
    return () => globalThis.removeEventListener?.(noticeDismissedEvent, onDismissalChange);
}

export function SampleDataNotice() {
    // Hidden during server render, then read from storage, so a dismissed notice never flashes.
    const noticeIsDismissed = useSyncExternalStore(
        subscribeToNoticeDismissal,
        () => readSampleDataNoticeDismissed(globalThis.localStorage),
        () => true
    );

    if (noticeIsDismissed) return null;
    return (
        <div className="sample-data-notice" role="status">
            <p>
                You&apos;re viewing sample data. To show your listings, set{' '}
                <code>KISMET_DATA_MODE=live</code>, <code>KISMET_SECRET_KEY</code> and{' '}
                <code>NEXT_PUBLIC_KISMET_PUBLISHABLE_KEY</code> in <code>.env.local</code>.{' '}
                <a
                    href="https://developers.kismet.travel/guides/developer-access/"
                    target="_blank"
                    rel="noreferrer"
                >
                    Get your key →
                </a>
            </p>
            <button
                type="button"
                aria-label="Dismiss sample data notice"
                onClick={() => {
                    writeSampleDataNoticeDismissed(globalThis.localStorage);
                    globalThis.dispatchEvent(new Event(noticeDismissedEvent));
                }}
            >
                ×
            </button>
        </div>
    );
}
