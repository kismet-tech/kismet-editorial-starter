'use client';

import { BookableProductResults } from '@kismet-tech/fixtures';
import type { ComponentProps } from 'react';
import { filterJourney } from './filter-journey';

import { EditorialResultsMap } from './results-map';

export function CardGrid(props: ComponentProps<typeof BookableProductResults>) {
    return (
        <BookableProductResults
            {...filterJourney}
            imageAspectRatio="4 / 5"
            {...props}
            mapComponent={props.mapComponent ?? EditorialResultsMap}
        />
    );
}
