/** Proposed read model for a draft Line landing. Published prices still come from a quote. */
export interface LineLandingPreview {
    template: 'seasonal-promotion';
    mode: 'review';
    edition: string;
    seasonLabel: string;
    homesTitle: string;
    hero: { url: string; alt: string; caption: string };
    offer: {
        label: string;
        title: string;
        description: string;
        sectionTitle: string;
        termsSummary: string;
        image: { url: string; alt: string };
        scope: { kind: 'LINE'; lineId: string; membership: 'pinned'; productIds: readonly string[] };
        terms: {
            arrivalsFrom: string;
            arrivalsThrough: string;
            arrivalDays: readonly string[];
            nights: number;
            percentOffLodging: number;
        };
        popup: { trigger: 'page_load'; snoozeDays: number; dismissLabel?: string };
        sample: { publicNightlyMinor: number; memberNightlyMinor: number; currency: string };
    };
}
