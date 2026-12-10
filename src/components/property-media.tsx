/**
 * Renders the exact SDK media field when the Developer API supplies one.
 * Reference: Kismet-SDK/docs/evaluation/autohelix-recipe-loop.md and
 * Kismet-SDK Beads phase Kismet-06hu28.13.
 */
import type { VacationRentalDetail, VacationRentalSummary } from '@kismet-tech/sdk';
import { WireframeMedia } from './wireframe-media';

type PropertyMediaProps = {
    readonly property: VacationRentalDetail | VacationRentalSummary;
    readonly ratio?: 'landscape' | 'card' | 'portrait';
};

export function PropertyMedia({ property, ratio = 'card' }: PropertyMediaProps) {
    const propertyHeroImageUrl = property.media.hero?.url;
    const propertyHeroImageAlternativeText = property.media.hero?.alt ?? `${property.name} media`;

    if (!propertyHeroImageUrl) {
        return <WireframeMedia label={propertyHeroImageAlternativeText} ratio={ratio} />;
    }

    return (
        <div className={`property-media ratio-${ratio}`}>
            {/* The URL is trusted API data and may use a collection-specific host. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={propertyHeroImageUrl} alt={propertyHeroImageAlternativeText} />
        </div>
    );
}
