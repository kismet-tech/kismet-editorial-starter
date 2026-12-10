'use client';
import { useCallback, useSyncExternalStore, type ReactNode } from 'react';
import { visibleRate, type RateIntent, type ScopedRate, type Stay } from './private-stay';
import styles from './perks.module.css';

export function PrivateRate({
    rate,
    scope,
    property,
    stay,
    icon,
    showComparison = false,
    onChoose,
}: {
    rate?: ScopedRate;
    scope: string | null;
    property: string;
    stay?: Stay;
    icon?: ReactNode;
    showComparison?: boolean;
    onChoose?: (selection: RateIntent) => void;
}) {
    const expires = rate?.state === 'priced' ? Date.parse(rate.expiresAt) : NaN;
    const subscribe = useCallback(
        (notify: () => void) => {
            if (!Number.isFinite(expires)) return () => {};
            let timer: ReturnType<typeof setTimeout>;
            function check() {
                const delay = expires - Date.now();
                if (delay <= 0) notify();
                else timer = setTimeout(check, Math.min(delay, 2147483647));
            }
            check();
            return () => clearTimeout(timer);
        },
        [expires]
    );
    // Hide private prices until the client verifies freshness and recheck on expiry.
    const fresh = useSyncExternalStore(
        subscribe,
        () => expires > Date.now(),
        () => false
    );
    const current = visibleRate(rate, scope, property, stay, fresh ? Date.now : Infinity);
    if (!current) return null;
    const format =
        current.state === 'priced'
            ? new Intl.NumberFormat('en-US', { style: 'currency', currency: current.currency })
            : null;
    const amount = (minor: number) =>
        format?.format(minor / 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2));
    return (
        <span className={styles.rate}>
            <span className={styles.badge}>
                {icon}
                {current.label}
            </span>
            {current.state === 'priced' && (
                <>
                    {showComparison &&
                        current.publicMinor !== undefined &&
                        Number.isSafeInteger(current.publicMinor) &&
                        current.publicMinor > current.adjustedMinor && (
                            <s aria-label={'Standard rate ' + amount(current.publicMinor)}>
                                {amount(current.publicMinor)}
                            </s>
                        )}
                    <strong>{amount(current.adjustedMinor)}</strong> / {current.unit}
                </>
            )}
            {onChoose && (current.state === 'verify' || current.state === 'priced') && (
                <button
                    type="button"
                    onClick={() => {
                        if (current.state === 'priced' && expires <= Date.now()) return;
                        onChoose({ intent: current.intent, rateKey: current.rateKey });
                    }}
                >
                    {current.state === 'verify' ? 'Verify to see your rate' : 'Choose private rate'}
                </button>
            )}
        </span>
    );
}
