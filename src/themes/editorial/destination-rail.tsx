'use client';

import Image from 'next/image';
import Link from '@/components/site-link';
import { useEffect, useRef, useState } from 'react';
import type { ThemeDestination } from '@/themes/types';
import { copy } from './profile';
import styles from './editorial.module.css';

export function DestinationRail({
    destinations,
}: {
    readonly destinations: readonly ThemeDestination[];
}) {
    const rail = useRef<HTMLUListElement>(null);
    const [edges, setEdges] = useState({ start: true, end: true });

    useEffect(() => {
        const list = rail.current;
        if (!list) return;

        const readEdges = () => {
            const start = list.scrollLeft < 2;
            const end = list.scrollWidth - list.clientWidth - list.scrollLeft < 2;
            setEdges((previous) =>
                previous.start === start && previous.end === end ? previous : { start, end }
            );
        };
        const observer = new ResizeObserver(readEdges);
        observer.observe(list);
        list.addEventListener('scroll', readEdges, { passive: true });
        readEdges();
        return () => {
            observer.disconnect();
            list.removeEventListener('scroll', readEdges);
        };
    }, []);

    function move(direction: -1 | 1) {
        const list = rail.current;
        const first = list?.children[0];
        const second = list?.children[1];
        if (!list || !first || !second) return;
        list.scrollBy({
            left:
                direction *
                (second.getBoundingClientRect().left - first.getBoundingClientRect().left),
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'instant'
                : 'smooth',
        });
    }

    return (
        <section className={styles.destinations} aria-labelledby="editorial-destinations">
            <div className={`${styles.content} ${styles.sectionHeading}`}>
                <h2 id="editorial-destinations">{copy.home.destinations}</h2>
                <div className={styles.railActions}>
                    <Link href="/blog">{copy.home.guides}</Link>
                    <div className={styles.railArrows}>
                        <button
                            type="button"
                            aria-label={copy.home.previousDestination}
                            aria-controls="editorial-destination-rail"
                            disabled={edges.start}
                            onClick={() => move(-1)}
                        >
                            ←
                        </button>
                        <button
                            type="button"
                            aria-label={copy.home.nextDestination}
                            aria-controls="editorial-destination-rail"
                            disabled={edges.end}
                            onClick={() => move(1)}
                        >
                            →
                        </button>
                    </div>
                </div>
            </div>
            <ul ref={rail} id="editorial-destination-rail" className={styles.rail}>
                {destinations.map(({ name, href, image, region }) => (
                    <li key={href}>
                        <Link href={href} className={styles.destinationCard}>
                            {image && (
                                <Image
                                    src={image.src}
                                    alt={image.alt}
                                    fill
                                    sizes="(max-width: 680px) 78vw, 29vw"
                                    unoptimized={image.src.startsWith('https://')}
                                />
                            )}
                            <div className={styles.destinationCaption}>
                                {region && <span>{region}</span>}
                                <strong>{name}</strong>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
