'use client';

import { sendKismetVisitorEvent } from '@kismet-tech/sdk/events';

import { useRef, useState, type ReactNode } from 'react';
import {
    MemberRate,
    ProductPriceLine,
    type MemberRateData,
    type ProductPrice,
} from './member-rate';
import styles from './product-card.module.css';

export type ProductCardContent = {
    id: string;
    title: string;
    description: string;
    category?: string;
    badges?: {
        photoTopLeft?: readonly string[];
        photoBottomLeft?: readonly string[];
        detailsTopRight?: readonly string[];
    };
    price?: ProductPrice;
    memberRate?: MemberRateData;

    photos: readonly { src: string; alt: string }[];
};

type ProductCardProps = {
    product: ProductCardContent;
    imageAspectRatio?: string;
    photoIndicator?: 'dots' | 'counter';
    actions?: ReactNode;
    footer?: ReactNode;
    onSelect?: () => void;
    showComparison?: boolean;
    memberRateMark?: ReactNode;
    onMemberSignIn?: () => void;
};

export function ProductCard({
    product,
    imageAspectRatio,
    photoIndicator = 'dots',
    actions,
    footer,
    onSelect,
    showComparison = false,
    memberRateMark,
    onMemberSignIn,
}: ProductCardProps) {
    const photos = useRef<HTMLDivElement>(null);
    const [photoIndex, setPhotoIndex] = useState(0);
    const count = product.photos.length;
    const current = Math.min(photoIndex, count - 1);
    const firstDot = Math.max(0, Math.min(current - 2, count - 5));
    function selectProduct() {
        sendKismetVisitorEvent(
            'product:select',
            { productId: product.id },
            { emitter: 'product-card' }
        );
        onSelect?.();
    }

    function movePhoto(direction: number) {
        const rail = photos.current;
        if (!rail || count < 2) return;
        const next = (current + direction + count) % count;
        rail.scrollTo({ left: next * rail.clientWidth });
    }
    const { badges, price, memberRate } = product;
    function badgeGroup(labels: readonly string[] | undefined, position: string) {
        return (
            Boolean(labels?.length) && (
                <ul
                    className={styles.badges}
                    data-badge-position={position}
                    aria-label="Highlights"
                >
                    {[...new Set(labels)].map((label) => (
                        <li key={label}>{label}</li>
                    ))}
                </ul>
            )
        );
    }
    return (
        <article className={styles.card} aria-label={product.title}>
            <div className={styles.media}>
                <div
                    ref={photos}
                    onScroll={({ currentTarget: rail }) => {
                        if (rail.clientWidth)
                            setPhotoIndex(
                                Math.max(0, Math.round(rail.scrollLeft / rail.clientWidth))
                            );
                    }}
                    onKeyDown={(event) => {
                        if (count < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight'))
                            return;
                        event.preventDefault();
                        movePhoto(event.key === 'ArrowLeft' ? -1 : 1);
                    }}
                    className={styles.photos}
                    style={{ aspectRatio: imageAspectRatio }}
                    tabIndex={product.photos.length > 1 ? 0 : undefined}
                    aria-label={product.title + ' photos'}
                >
                    {product.photos.map((photo, index) => {
                        // oxlint-disable-next-line next/no-img-element -- Installable React source uses the host's photo URLs.
                        const image = <img src={photo.src} alt={photo.alt} loading="lazy" />;
                        return (
                            <div className={styles.slide} key={photo.src}>
                                {onSelect ? (
                                    <button
                                        type="button"
                                        onClick={selectProduct}
                                        aria-label={
                                            'Open ' + product.title + ' · photo ' + (index + 1)
                                        }
                                    >
                                        {image}
                                    </button>
                                ) : (
                                    image
                                )}
                            </div>
                        );
                    })}
                </div>
                {product.photos.length > 1 && (
                    <div className={styles.photoControls}>
                        {[-1, 1].map((direction) => (
                            <button
                                key={direction}
                                type="button"
                                aria-label={direction === -1 ? 'Previous photo' : 'Next photo'}
                                onClick={() => movePhoto(direction)}
                            >
                                <svg
                                    aria-hidden="true"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path
                                        d={direction === -1 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}
                                    />
                                </svg>
                            </button>
                        ))}
                    </div>
                )}
                {count > 1 && (
                    <div
                        className={styles.progress}
                        data-photo-indicator={photoIndicator}
                        role="status"
                        aria-label="Photo position"
                    >
                        <span className={photoIndicator === 'dots' ? styles.srOnly : undefined}>
                            {current + 1} of {count}
                        </span>
                        {photoIndicator === 'dots' &&
                            product.photos.slice(firstDot, firstDot + 5).map((_, offset) => {
                                const index = offset + firstDot;
                                const edge =
                                    (offset === 0 && firstDot > 0) ||
                                    (offset === 4 && index < count - 1);
                                return (
                                    <i
                                        key={index}
                                        aria-hidden="true"
                                        data-active={index === current || undefined}
                                        data-edge={edge || undefined}
                                    />
                                );
                            })}
                    </div>
                )}
                {badgeGroup(badges?.photoTopLeft, 'photo-top-left')}
                {badgeGroup(badges?.photoBottomLeft, 'photo-bottom-left')}
                {actions && <div className={styles.actions}>{actions}</div>}
            </div>
            <div className={styles.copy}>
                <div className={styles.heading}>
                    <div>
                        {product.category && <p className={styles.category}>{product.category}</p>}
                        <h2>
                            {onSelect ? (
                                <button type="button" onClick={selectProduct}>
                                    {product.title}
                                </button>
                            ) : (
                                product.title
                            )}
                        </h2>
                    </div>
                    {badgeGroup(badges?.detailsTopRight, 'details-top-right')}
                </div>
                <p>{product.description}</p>
                {memberRate && (
                    <MemberRate
                        rate={memberRate}
                        mark={memberRateMark}
                        onSignIn={onMemberSignIn}
                        showComparison={showComparison}
                    />
                )}
                {price && memberRate?.state !== 'priced' && (
                    <ProductPriceLine price={price} showComparison={showComparison} />
                )}
                {footer}
            </div>
        </article>
    );
}
