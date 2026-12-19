'use client';
import { ManagedLocationMap } from "../../../vendor/kismet-map/managed-map";
import { BookableProductLocationMap } from '@kismet-tech/fixtures';
import type { ComponentProps } from 'react';
import styles from './location-map.module.css';

function regionLabel(country?: string | null, region?: string | null) {
    if (!country || country === 'US' || country === 'USA') return region;
    if (!/^[a-z]{2}$/i.test(country)) return country;
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(country) ?? country;
}

export function PropertyLocationMap(props: ComponentProps<typeof BookableProductLocationMap>) {
    const { location, nearbyAttractions } = props.product;
    const address = [location?.locality, regionLabel(location?.country, location?.region)]
        .filter(Boolean)
        .join(', ');
    const geo = location?.geo;
    if (!address && !geo && !nearbyAttractions.length) return null;
    return (
        <>
            {props.showHeading !== false && (
                <header className={styles.heading}>
                    <div>
                        <h2>Location</h2>
                        {address && <p>{address}</p>}
                    </div>
                    {geo && (
                        <a
                            href={
                                'https://www.google.com/maps/dir/?api=1&destination=' +
                                geo.latitude +
                                ',' +
                                geo.longitude
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Get directions
                        </a>
                    )}
                </header>
            )}
            <ManagedLocationMap
                product={props.product}
                testOrigin={process.env.NEXT_PUBLIC_KISMET_MAP_TEST_ORIGIN}
            >
                <BookableProductLocationMap
                    {...props}
                    showHeading={false}
                    basemapUrl={props.basemapUrl ?? 'https://maps.kismet.travel/v1'}
                />
            </ManagedLocationMap>
        </>
    );
}
