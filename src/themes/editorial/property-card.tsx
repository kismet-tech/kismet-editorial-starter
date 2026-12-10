'use client';

import { BookableProductCard } from '@kismet-tech/fixtures';
import type { ComponentProps } from 'react';

type CardProps = ComponentProps<typeof BookableProductCard>;
export function PropertyCard(props: CardProps & { onSelect: NonNullable<CardProps['onSelect']> }) {
    return <BookableProductCard imageAspectRatio="4 / 5" {...props} />;
}
