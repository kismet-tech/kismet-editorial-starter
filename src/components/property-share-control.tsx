/** Phase 3B public sharing: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
'use client';

import { useState } from 'react';
import { createPropertyShareMetadata } from '@kismet-tech/sdk/contracts';
import { useKismetActionReadiness } from '@kismet-tech/sdk/react';

type PropertyShareControlProps = {
    readonly propertySlug: string;
    readonly propertyName: string;
    readonly propertyDescription?: string;
    readonly propertyImageUrl?: string;
    readonly propertyOrigin: string;
};

export function PropertyShareControl({
    propertySlug,
    propertyName,
    propertyDescription,
    propertyImageUrl,
    propertyOrigin,
}: PropertyShareControlProps) {
    const [shareStatus, setShareStatus] = useState('');
    const propertyShareActionReadiness = useKismetActionReadiness();

    async function shareCurrentProperty(shareMode: 'native' | 'copy') {
        const shareMetadata = createPropertyShareMetadata({
            origin: propertyOrigin,
            propertySlug,
            propertyName,
            description: propertyDescription,
            imageUrl: propertyImageUrl,
        });
        const nativeShareFunction = navigator.share;
        if (shareMode === 'native' && nativeShareFunction) {
            await nativeShareFunction.call(navigator, {
                title: shareMetadata.title,
                text: shareMetadata.description,
                url: shareMetadata.url,
            });
            setShareStatus('Property shared.');
            return;
        }

        await navigator.clipboard.writeText(shareMetadata.url);
        setShareStatus('Link copied.');
    }

    const propertyShareUrl = `${propertyOrigin}/properties/${encodeURIComponent(propertySlug)}`;

    return (
        <div className="property-share-controls" data-kismet-share-url={propertyShareUrl}>
            <button
                {...propertyShareActionReadiness}
                type="button"
                data-kismet-action-id="property-share"
                onClick={() => void shareCurrentProperty('native')}
            >
                Share property
            </button>
            <button
                type="button"
                data-kismet-share-copy
                onClick={() => void shareCurrentProperty('copy')}
            >
                Copy link
            </button>
            <span aria-live="polite">{shareStatus}</span>
        </div>
    );
}
