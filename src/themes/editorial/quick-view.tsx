'use client';
import { BookableProductResults, type BookableProductCardData } from '@kismet-tech/fixtures';
import type { ComponentProps } from 'react';
import styles from './quick-view.module.css';

type QuickViewProps = Pick<
    ComponentProps<typeof BookableProductResults>,
    | 'loadSheetData'
    | 'links'
    | 'availability'
    | 'imageAspectRatio'
    | 'onReserve'
    | 'guestCheckout'
    | 'propertyDrawerAppearance'
    | 'renderCardActions'
    | 'renderQuickViewActions'
> & { product: BookableProductCardData };

export function PropertyQuickView({ product, ...host }: QuickViewProps) {
    return (
        <BookableProductResults
            imageAspectRatio="4 / 5"
            {...host}
            products={[product]}
            className={styles.preview}
            serverDriven
            showActionBar={false}
            showSavedStays={false}
        />
    );
}
