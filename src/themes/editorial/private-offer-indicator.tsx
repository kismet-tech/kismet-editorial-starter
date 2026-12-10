'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { PrivateOfferList, type PrivateOfferRow } from './private-offer-list';
import styles from './private-offer-indicator.module.css';

/** Structural input compatible with the preview @kismet-tech/sdk/contracts selector. */
export type PrivateOfferNavigation =
    | { kind: 'hidden' }
    | { kind: 'offer'; privateOfferId: string }
    | { kind: 'list' };

type IndicatorProps = {
    indicator: PrivateOfferNavigation;
    offers?: readonly PrivateOfferRow[];
    onModify?: (id: string) => void;
    onOpen: (intent: Exclude<PrivateOfferNavigation, { kind: 'hidden' }>) => void;
};
export function PrivateOfferIndicator(props: IndicatorProps) {
    const key = JSON.stringify([props.indicator, props.offers?.map((o) => o.id)]);
    return <OfferTrigger key={key} {...props} />;
}
function OfferTrigger({ indicator, offers, onOpen, onModify }: IndicatorProps) {
    const [expanded, setExpanded] = useState(false);
    const anchor = useRef<HTMLSpanElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const id = useId();
    useEffect(() => {
        if (!expanded) return;
        const outside = (event: PointerEvent | FocusEvent) => {
            if (event.target instanceof Node && !anchor.current?.contains(event.target))
                setExpanded(false);
        };
        document.addEventListener('pointerdown', outside);
        document.addEventListener('focusin', outside);
        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('focusin', outside);
        };
    }, [expanded]);
    if (indicator.kind === 'hidden') return null;
    const label = indicator.kind === 'offer' ? 'Your private offer' : 'Your private offers';
    const dropdown = indicator.kind === 'list' && Boolean(offers?.length);
    const dismiss = () => {
        setExpanded(false);
        trigger.current?.focus();
    };
    return (
        <span
            className={styles.anchor}
            ref={anchor}
            onKeyDown={(e) => {
                if (expanded && e.key === 'Escape') {
                    e.stopPropagation();
                    dismiss();
                }
            }}
        >
            <button
                ref={trigger}
                aria-expanded={dropdown ? expanded : undefined}
                aria-controls={dropdown && expanded ? id : undefined}
                type="button"
                className={styles.tag}
                onClick={() => (dropdown ? setExpanded(!expanded) : onOpen(indicator))}
                aria-label={label}
                title={label}
            >
                <svg
                    aria-hidden="true"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M20.5 13.5 13.5 20.5a2 2 0 0 1-2.8 0L2 11.8V2h9.8l8.7 8.7a2 2 0 0 1 0 2.8Z" />
                    <circle cx="7.5" cy="7.5" r="1" />
                </svg>
            </button>
            {dropdown && expanded && offers && (
                <section id={id} className={styles.panel} aria-label="Your private offers">
                    <h2>Your private offers</h2>
                    <PrivateOfferList
                        offers={offers}
                        onSelect={(privateOfferId) => {
                            dismiss();
                            onOpen({ kind: 'offer', privateOfferId });
                        }}
                        onModify={
                            onModify &&
                            ((offerId) => {
                                dismiss();
                                onModify(offerId);
                            })
                        }
                    />
                </section>
            )}
        </span>
    );
}
