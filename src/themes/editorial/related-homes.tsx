'use client';
import { BookableProductCard, type BookableProductCardData } from '@kismet-tech/fixtures';
import type { ReactNode } from 'react';
import styles from './related-homes.module.css';

export function RelatedHomes({
    title,
    products,
    onSelect,
    renderCardActions,
}: {
    title: string;
    products: readonly BookableProductCardData[];
    onSelect: (slug: string) => void;
    renderCardActions?: (product: BookableProductCardData) => ReactNode;
}) {
    if (!products.length) return null;
    return (
        <section aria-label={title}>
            <h2>{title}</h2>
            <div className={styles.rail} tabIndex={0} role="group" aria-label={title + ' carousel'}>
                {products.map((product) => (
                    <div key={product.slug}>
                        <BookableProductCard
                            product={product}
                            actions={renderCardActions?.(product)}
                            imageAspectRatio="4 / 5"
                            onSelect={() => onSelect(product.slug)}
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
