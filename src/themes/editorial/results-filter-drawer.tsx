'use client';
import { StaySearchDrawer } from '@kismet-tech/fixtures';
import type { ComponentProps } from 'react';
import { filterJourney } from './filter-journey';

export function ResultsFilterDrawer(props: ComponentProps<typeof StaySearchDrawer>) {
    function toggleDrawer() {
        // The pinned Fixture registers this cross-bundle command when its drawer mounts.
        window.__KISMET_COMMANDS__?.get('kismet:filter-drawer:toggle')?.(undefined);
    }
    return (
        <>
            <button type="button" aria-haspopup="dialog" onClick={toggleDrawer}>
                Filters
            </button>
            <StaySearchDrawer {...filterJourney} showStayFields={false} {...props} />
        </>
    );
}
