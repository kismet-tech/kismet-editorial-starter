'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './perks.module.css';

export type AccountPerk = { key: string; title: string };
type Props = {
    scope: string | null;
    snapshot?: { scope: string; items: readonly AccountPerk[] };
    onOpen: (perk: AccountPerk) => void;
    icon?: ReactNode;
    label?: string;
};

export function AccountPerks(props: Props) {
    return <ScopedPerks key={props.scope} {...props} />;
}

function ScopedPerks({ scope, snapshot, onOpen, icon, label = 'Perks in your account' }: Props) {
    const [expanded, setExpanded] = useState<string | null>(null);
    const root = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const items = scope && scope === snapshot?.scope ? snapshot.items : [];
    const open = items.length > 1 && expanded === scope;
    useEffect(() => {
        if (!open) return;
        function outside(e: PointerEvent) {
            if (!root.current?.contains(e.target as Node)) setExpanded(null);
        }
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
    }, [open]);
    if (!items.length) return null;
    return (
        <div
            className={styles.perks}
            ref={root}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(null);
            }}
            onKeyDown={(e) => {
                if (open && e.key === 'Escape') {
                    setExpanded(null);
                    trigger.current?.focus();
                }
            }}
        >
            <button
                type="button"
                ref={trigger}
                className={styles.trigger}
                aria-expanded={items.length > 1 ? open : undefined}
                onClick={() =>
                    items.length === 1 ? onOpen(items[0]) : setExpanded(open ? null : scope)
                }
            >
                <span aria-hidden="true">
                    {icon ?? (
                        <svg
                            viewBox="0 0 24 24"
                            width="18"
                            height="18"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                        >
                            <path d="M3 3h9l10 10-9 9L3 12Z" />
                            <circle cx="8" cy="8" r="1" />
                        </svg>
                    )}
                </span>
                {label}
                {items.length > 1 && <span aria-hidden="true">⌄</span>}
            </button>
            {open && (
                <div className={styles.list}>
                    {items.map((item) => (
                        <button
                            type="button"
                            key={item.key}
                            onClick={() => {
                                setExpanded(null);
                                onOpen(item);
                            }}
                        >
                            {item.title}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
