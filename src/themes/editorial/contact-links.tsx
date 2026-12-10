'use client';

import {
    KismetContactButton,
    type KismetContactButtonTargetInput,
} from '@kismet-tech/sdk/contact-button';
import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import styles from './contact-links.module.css';

export type ContactLink = KismetContactButtonTargetInput & {
    name: string;
    label: string;
    displayValue?: string;
};

const desktop = '(min-width: 768px) and (hover: hover) and (pointer: fine)';
const paths = {
    phone: 'M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2-2-5Z',
    sms: 'M21 11a8 8 0 0 1-8 8H8l-5 3 1.4-5A8 8 0 0 1 3 12v-1a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8ZM8 10h8M8 14h5',
    email: 'M3 5h18v14H3z M3 6l9 7 9-7',
    more: 'M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2 M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
};
// Simple Icons v13.21.0, siWhatsapp (CC0).
const whatsapp =
    'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

function Icon({ type }: { type: ContactLink['type'] }) {
    return (
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
            {type === 'whatsapp' ? (
                <path fill="currentColor" d={whatsapp} />
            ) : (
                <path
                    d={
                        type === 'phone' || type === 'sms' || type === 'email'
                            ? paths[type]
                            : paths.more
                    }
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            )}
        </svg>
    );
}

export function ContactLinks({
    links,
    onActivate,
    revealOnDesktop = false,
    presentation = 'inline',
}: {
    links: readonly ContactLink[];
    onActivate?: (link: ContactLink, event: MouseEvent<HTMLAnchorElement>) => void;
    revealOnDesktop?: boolean;
    presentation?: 'inline' | 'grouped';
}) {
    const [expanded, expand] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const groupId = useId();
    useEffect(() => {
        const media = window.matchMedia(desktop);
        const reset = () => expand(null);
        media.addEventListener('change', reset);
        return () => media.removeEventListener('change', reset);
    }, []);
    if (!links.length) return null;
    const grouped = presentation === 'grouped';
    return (
        <nav
            aria-label="Contact us"
            className={styles.contact}
            data-grouped={grouped || undefined}
            data-open={(grouped && open) || undefined}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) expand(null);
            }}
            onKeyDown={(event) => {
                if (event.key !== 'Escape') return;
                if (expanded) expand(null);
                else if (grouped && open) {
                    setOpen(false);
                    trigger.current?.focus();
                }
            }}
        >
            {grouped && (
                <button
                    ref={trigger}
                    type="button"
                    className={styles.trigger}
                    aria-expanded={open}
                    aria-controls={groupId}
                    onClick={() => {
                        setOpen(!open);
                        expand(null);
                    }}
                >
                    <Icon type="sms" /> Contact us
                </button>
            )}
            <div
                className={styles.tray}
                id={groupId}
                inert={grouped && !open}
                aria-hidden={grouped && !open ? true : undefined}
            >
                <div className={styles.mask}>
                    <div className={styles.links}>
                        {links.map((link) => {
                            const { label, displayValue, ...target } = link;
                            const value = displayValue || link.phone || link.email || link.url;
                            const revealed = revealOnDesktop && expanded === link.name;
                            return (
                                <KismetContactButton
                                    key={link.name}
                                    {...target}
                                    aria-label={revealed ? label + ': ' + value : label}
                                    title={label}
                                    data-revealed={revealed || undefined}
                                    onClick={(event) => {
                                        if (
                                            revealOnDesktop &&
                                            !revealed &&
                                            window.matchMedia(desktop).matches &&
                                            !event.metaKey &&
                                            !event.ctrlKey &&
                                            !event.altKey &&
                                            !event.shiftKey
                                        ) {
                                            event.preventDefault();
                                            expand(link.name);
                                            return;
                                        }
                                        onActivate?.(link, event);
                                    }}
                                >
                                    <Icon type={link.type} />
                                    <span className={styles.reveal} aria-hidden="true">
                                        <span>{value}</span>
                                    </span>
                                </KismetContactButton>
                            );
                        })}
                    </div>
                </div>
            </div>
        </nav>
    );
}
