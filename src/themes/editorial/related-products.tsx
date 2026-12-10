'use client';

import { ProductCard, type ProductCardContent } from './product-card';
import type { ComponentProps, ReactNode } from 'react';
import styles from './related-products.module.css';

type RelatedProductsProps = {
    title: string;
    products: readonly ProductCardContent[];
    onSelect?: (product: ProductCardContent) => void;
    renderActions?: (product: ProductCardContent) => ReactNode;
} & Pick<
    ComponentProps<typeof ProductCard>,
    'photoIndicator' | 'imageAspectRatio' | 'showComparison' | 'memberRateMark' | 'onMemberSignIn'
>;

export function RelatedProducts({
    title,
    products,
    onSelect,
    renderActions,
    ...cardOptions
}: RelatedProductsProps) {
    if (products.length === 0) return null;
    return (
        <section aria-label={title}>
            <h2>{title}</h2>
            <div className={styles.rail} tabIndex={0} role="group" aria-label={title + ' carousel'}>
                {products.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        {...cardOptions}
                        actions={renderActions?.(product)}
                        onSelect={onSelect && (() => onSelect(product))}
                    />
                ))}
            </div>
        </section>
    );
}
