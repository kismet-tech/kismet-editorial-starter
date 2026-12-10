'use client';

import { ProductCard, type ProductCardContent } from './product-card';
import type { ComponentProps, ReactNode } from 'react';
import styles from './product-grid.module.css';

type ProductGridProps = {
    products: readonly ProductCardContent[];
    onSelect?: (product: ProductCardContent) => void;
    renderActions?: (product: ProductCardContent) => ReactNode;
} & Pick<
    ComponentProps<typeof ProductCard>,
    'photoIndicator' | 'imageAspectRatio' | 'showComparison' | 'memberRateMark' | 'onMemberSignIn'
>;

export function ProductGrid({
    products,
    onSelect,
    renderActions,
    ...cardOptions
}: ProductGridProps) {
    return (
        <div className={styles.grid} aria-label="Products" role="group">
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
    );
}
