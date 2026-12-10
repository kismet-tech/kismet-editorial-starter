import type { ReactNode } from 'react';
import { HeroBackdrop, type HeroPhoto } from './hero-backdrop';
import styles from './photo-hero.module.css';

export function PhotoHero({
    photos,
    headline,
    introduction,
    headingId,
    children,
}: {
    readonly photos: readonly HeroPhoto[];
    readonly headingId?: string;
    readonly headline: string;
    readonly introduction?: string;
    readonly children?: ReactNode;
}) {
    return (
        <section
            data-kismet-photo-hero=""
            className={styles.hero}
            aria-label={headingId ? undefined : headline}
            aria-labelledby={headingId}
        >
            <HeroBackdrop photos={photos} />
            <div className={styles.heroContent}>
                <h1 id={headingId}>{headline}</h1>
                {introduction && <p>{introduction}</p>}
                {children}
            </div>
        </section>
    );
}
