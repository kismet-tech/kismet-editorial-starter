import type { ReactNode } from 'react';
import styles from './member-rate.module.css';

export type ProductPrice = { current: string; original?: string; detail?: string };
export type MemberRateData =
    | { state: 'discoverable'; label?: string }
    | { state: 'priced'; label?: string; price: ProductPrice };

export function ProductPriceLine({
    price,
    showComparison = false,
}: {
    price: ProductPrice;
    showComparison?: boolean;
}) {
    return (
        <p className={styles.price}>
            {showComparison && price.original && (
                <s aria-label={'Original price ' + price.original}>{price.original}</s>
            )}
            <strong>{price.current}</strong>
            {price.detail && <span>{price.detail}</span>}
        </p>
    );
}

export function MemberRate({
    rate,
    mark,
    onSignIn,
    showComparison = false,
}: {
    rate: MemberRateData;
    mark?: ReactNode;
    onSignIn?: () => void;
    showComparison?: boolean;
}) {
    const label = (
        <>
            <span aria-hidden="true" className={styles.mark}>
                {mark ?? (
                    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" focusable="false">
                        <path
                            d="M3 13c2.4-3.4 5.2-5.2 8.4-6.3M5 11.2C2.7 6.8 7.8 4 13 4c0 4.7-3.4 8.6-8 7.2Z"
                            stroke="currentColor"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                )}
            </span>
            {rate.label ?? (rate.state === 'priced' ? 'Member rate' : 'Member rate available')}
        </>
    );

    return (
        <div className={styles.memberRate} data-member-rate={rate.state}>
            {rate.state === 'discoverable' && onSignIn ? (
                <button className={styles.label} type="button" onClick={onSignIn}>
                    {label}
                </button>
            ) : (
                <p className={styles.label}>{label}</p>
            )}
            {rate.state === 'priced' && (
                <ProductPriceLine price={rate.price} showComparison={showComparison} />
            )}
        </div>
    );
}
