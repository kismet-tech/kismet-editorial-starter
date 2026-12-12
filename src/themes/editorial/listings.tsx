'use client';

import type { ReactNode } from 'react';
import { useStayUrlState, writeStayUrlKeys } from '@kismet-tech/fixtures';
import { copy } from './profile';
import styles from './editorial.module.css';

export function Listings({
    title,
    count,
    children,
    home = false,
    headingLevel,
    search,
    detail,
}: {
    readonly title?: string;
    readonly count: number;
    readonly children: ReactNode;
    readonly home?: boolean;
    readonly headingLevel?: 'h1' | 'h2';
    readonly search?: ReactNode;
    readonly detail?: ReactNode;
}) {
    const { layout } = useStayUrlState();
    const map = layout === 'map';
    const Heading = headingLevel ?? (home ? 'h2' : 'h1');

    return (
        <section className={styles.listings} aria-labelledby="editorial-listings">
            <div className={styles.sectionHeading}>
                <Heading id="editorial-listings">{title ?? copy.results.title}</Heading>
                <div
                    className={styles.resultsView}
                    role="group"
                    aria-label={copy.results.viewLabel}
                >
                    <button
                        type="button"
                        aria-pressed={!map}
                        onClick={() => writeStayUrlKeys({ layout: null, sheet: null })}
                    >
                        {copy.results.list}
                    </button>
                    <button
                        type="button"
                        aria-pressed={map}
                        onClick={() => writeStayUrlKeys({ layout: 'map', sheet: null })}
                    >
                        {copy.results.map}
                    </button>
                </div>
            </div>
            {search}
            {detail}
            {home && (
                <p className={styles.resultCount}>
                    {count} {count === 1 ? copy.results.home : copy.results.homes}
                </p>
            )}
            {children}
        </section>
    );
}
