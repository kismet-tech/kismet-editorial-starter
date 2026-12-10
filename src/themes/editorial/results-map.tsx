'use client';

import {
    BookableProductResultsMap,
    type BookableProductResultsMapProps,
} from '@kismet-tech/fixtures';

import { useState } from 'react';
import styles from './results-map.module.css';

type Pin = NonNullable<BookableProductResultsMapProps['mapItems']>[number];
type Mode = 'walk' | 'bike' | 'drive' | 'transit';

export interface NearbyMapGuide {
    origin: Pin;
    places: readonly {
        id: string;
        name: string;
        description?: string;
        location?: Pin['location'];
        travelTimes?: Partial<Record<Mode, number>>;
    }[];
}

const modes = {
    walk: [
        'Walking',
        'M14 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 13l3-5 4-1 2 5 4 2M12 8l-2 7 4 3 1 5M10 15l-4 7',
    ],
    bike: [
        'Cycling',
        'M6 21a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm12 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM6 17l4-8 4 8H6l8-8h2M14 5h3l2 12M8 8h4',
    ],
    drive: ['Driving', 'M3 13l2-7h14l2 7v6H3zM3 12h18M6 15h2m8 0h2M5 19v2m14-2v2'],
    transit: [
        'Public transit',
        'M6 17V5q0-3 6-3t6 3v12q0 2-2 2H8q-2 0-2-2Zm0-6h12M9 15h1m4 0h1M9 19l-3 4m9-4 3 4',
    ],
} as const;

export function EditorialResultsMap({
    nearby,
    ...props
}: BookableProductResultsMapProps & { nearby?: NearbyMapGuide }) {
    const [expanded, setExpanded] = useState(false);
    const [selected, setSelected] = useState<string | null>(null);
    const open = Boolean(expanded && nearby?.places.length);
    const placePins =
        open && nearby
            ? nearby.places.flatMap((place) =>
                  place.location
                      ? [
                            {
                                id: place.id,
                                slug: 'nearby:' + place.id,
                                name: place.name,
                                location: place.location,
                                description: place.description,
                            },
                        ]
                      : []
              )
            : [];
    return (
        <div className={styles.map}>
            <BookableProductResultsMap
                {...props}
                mapItems={open && nearby ? [nearby.origin, ...placePins] : props.mapItems}
                activeProductSlug={open ? selected : props.activeProductSlug}
                onOpenProduct={(slug) => {
                    if (open && placePins.some((pin) => pin.slug === slug)) setSelected(slug);
                    else props.onOpenProduct(slug);
                }}
                onCloseProduct={open ? () => setSelected(null) : props.onCloseProduct}
                basemapUrl={
                    props.basemapUrl ??
                    (process.env.NEXT_PUBLIC_KISMET_BASEMAP_URL?.trim() ||
                        'https://maps.kismet.travel/v1')
                }
            />
            {nearby && nearby.places.length > 0 && (
                <section className={styles.guide} aria-label="Nearby places">
                    <button
                        className={styles.toggle}
                        aria-expanded={open}
                        onClick={() => {
                            setExpanded(!open);
                            setSelected(null);
                        }}
                    >
                        What’s nearby <span aria-hidden="true">{open ? '−' : '+'}</span>
                    </button>
                    {open && (
                        <div className={styles.places}>
                            <p>From {nearby.origin.name} · Estimated travel times</p>
                            <ul>
                                {nearby.places.map((place) => {
                                    const slug = 'nearby:' + place.id;
                                    return (
                                        <li key={place.id} data-selected={selected === slug}>
                                            {place.location ? (
                                                <button
                                                    aria-pressed={selected === slug}
                                                    onClick={() =>
                                                        setSelected(selected === slug ? null : slug)
                                                    }
                                                >
                                                    {place.name}
                                                </button>
                                            ) : (
                                                <strong>{place.name}</strong>
                                            )}
                                            {place.description && <p>{place.description}</p>}
                                            <div className={styles.times}>
                                                {(Object.keys(modes) as Mode[]).map((mode) => {
                                                    const minutes = place.travelTimes?.[mode];
                                                    if (
                                                        minutes == null ||
                                                        !Number.isFinite(minutes) ||
                                                        minutes < 0
                                                    )
                                                        return null;
                                                    const [label, path] = modes[mode];
                                                    return (
                                                        <span key={mode} title={label}>
                                                            <svg
                                                                viewBox="0 0 24 24"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                strokeWidth="1.7"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                role="img"
                                                                aria-label={label}
                                                            >
                                                                <path d={path} />
                                                            </svg>
                                                            {minutes} min
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}
