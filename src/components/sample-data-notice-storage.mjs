/**
 * Remembers that a developer dismissed the sample-data notice. Storage can be missing or throw
 * (private mode, blocked site data), so every access is guarded. Kismet-ubo8ij.9
 */
export const SAMPLE_DATA_NOTICE_DISMISSED_KEY = 'kismet:sample-data-notice:dismissed';

export function readSampleDataNoticeDismissed(storage) {
    try {
        return storage?.getItem(SAMPLE_DATA_NOTICE_DISMISSED_KEY) === 'true';
    } catch {
        return false;
    }
}

export function writeSampleDataNoticeDismissed(storage) {
    try {
        storage?.setItem(SAMPLE_DATA_NOTICE_DISMISSED_KEY, 'true');
    } catch {
        // Dismissal lasts for this page view only when storage is unavailable.
    }
}
