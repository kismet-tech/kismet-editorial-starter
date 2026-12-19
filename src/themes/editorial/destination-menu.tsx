'use client';

import Link from '@/components/site-link';
import { useRef } from 'react';
import type { ThemeDestination } from '@/themes/types';
import { copy } from './profile';
import styles from './editorial.module.css';

export function DestinationMenu({
    destinations,
}: {
    readonly destinations: readonly ThemeDestination[];
}) {
    const menu = useRef<HTMLDetailsElement>(null);
    function close() {
        if (menu.current) menu.current.open = false;
    }
    return (
        <details
            className={styles.headerDestination}
            ref={menu}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) close();
            }}
            onKeyDown={(event) => {
                if (event.key !== 'Escape' || !event.currentTarget.open) return;
                event.preventDefault();
                close();
                event.currentTarget.querySelector('summary')?.focus();
            }}
        >
            <summary>{copy.navigation.destinations}</summary>
            <div className={styles.headerMenu}>
                <Link href="/groups" onClick={close}>
                    {copy.navigation.allDestinations}
                </Link>
                {destinations.map(({ name, href }) => (
                    <Link key={href} href={href} onClick={close}>
                        {name}
                    </Link>
                ))}
            </div>
        </details>
    );
}
