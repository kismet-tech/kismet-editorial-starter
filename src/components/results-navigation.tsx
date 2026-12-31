'use client';
import { useEffect } from 'react';
import type { pageOfResults } from '@/lib/results-page-window';

/** Use native links so Next does not prefetch another page of cards. */
export function ResultsNavigation({
    nav,
    links,
}: {
    nav: ReturnType<typeof pageOfResults>['nav'];
    links: { first: string | null; next: string | null };
}) {
    useEffect(() => {
        // Fixtures changes layout by a shallow URL write. A map needs all pins.
        function changeLayout() {
            const url = new URL(window.location.href);
            if ((url.searchParams.get('layout') === 'map') === nav.map) return;
            url.searchParams.delete('resultsPage');
            url.searchParams.delete('resultsCursor');
            url.searchParams.delete('sheet');
            url.hash = 'rental-results';
            window.location.replace(url.href);
        }
        window.addEventListener('kismet:stay-url:ui', changeLayout);
        window.addEventListener('popstate', changeLayout);
        return () => {
            window.removeEventListener('kismet:stay-url:ui', changeLayout);
            window.removeEventListener('popstate', changeLayout);
        };
    }, [nav.map]);
    if (links.first || links.next)
        return (
            <nav aria-label="Rental results pages" className="shell">
                {links.first && <a href={links.first}>First page</a>}{' '}
                {links.next && (
                    <a rel="next" href={links.next}>
                        Next page
                    </a>
                )}
            </nav>
        );
    if (nav.pages < 2) return null;
    return (
        <nav
            aria-label="Rental results pages"
            style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 16,
                padding: '24px 0 96px',
            }}
        >
            {nav.previous && (
                <a
                    style={{ paddingBlock: 12, textDecoration: 'underline' }}
                    rel="prev"
                    href={nav.previous}
                >
                    Previous
                </a>
            )}
            <span aria-current="page">
                Page {nav.number} of {nav.pages}
            </span>
            {nav.next && (
                <a
                    style={{ paddingBlock: 12, textDecoration: 'underline' }}
                    rel="next"
                    href={nav.next}
                >
                    Next
                </a>
            )}
        </nav>
    );
}
