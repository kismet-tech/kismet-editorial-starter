'use client';
import Image from 'next/image';
import { useRef } from 'react';
import styles from './destination-navigation.module.css';
type Destination = { name: string; href: string; imageUrl?: string };
export function DestinationNavigation({
    destinations,
    title = 'Destinations',
}: {
    destinations: readonly Destination[];
    title?: string;
}) {
    const menu = useRef<HTMLDetailsElement>(null);
    const rail = useRef<HTMLDivElement>(null);
    if (!destinations.length) return null;
    return (
        <nav className={styles.nav} aria-label={title}>
            <header>
                <details
                    ref={menu}
                    onKeyDown={(e) => {
                        if (e.key === 'Escape' && menu.current) {
                            menu.current.open = false;
                            menu.current.querySelector('summary')?.focus();
                        }
                    }}
                >
                    <summary>{title}</summary>
                    <div>
                        {destinations.map((d) => (
                            <a
                                key={d.href}
                                href={d.href}
                                onClick={() => {
                                    if (menu.current) menu.current.open = false;
                                }}
                            >
                                {d.name}
                            </a>
                        ))}
                    </div>
                </details>
                <span>
                    <button
                        type="button"
                        aria-label="Previous destinations"
                        onClick={() => rail.current?.scrollBy({ left: -rail.current.clientWidth })}
                    >
                        ←
                    </button>{' '}
                    <button
                        type="button"
                        aria-label="Next destinations"
                        onClick={() => rail.current?.scrollBy({ left: rail.current.clientWidth })}
                    >
                        →
                    </button>
                </span>
            </header>
            <div className={styles.rail} ref={rail}>
                {destinations.map((d) => (
                    <a key={d.href} href={d.href}>
                        {d.imageUrl && (
                            <Image unoptimized width={960} height={640} src={d.imageUrl} alt="" />
                        )}
                        <strong>{d.name}</strong>
                    </a>
                ))}
            </div>
        </nav>
    );
}
