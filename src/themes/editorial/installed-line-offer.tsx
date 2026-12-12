'use client';

import { useEffect, useRef, useState } from 'react';
import type { LineOffer } from '@/lib/kismet/line-award';
import styles from './group.module.css';

export function InstalledLineOffer({ slug }: { slug: string }) {
    const [offer, setOffer] = useState<LineOffer | null>(null);
    const [signIn, setSignIn] = useState(false);
    const dialog = useRef<HTMLDialogElement>(null);
    const dismissed = useRef(false);
    useEffect(() => {
        let pending: AbortController;
        let expiry: ReturnType<typeof setTimeout>;
        const clear = () => { setOffer(null); setSignIn(false); dialog.current?.close(); };
        async function refresh() {
            pending?.abort();
            clearTimeout(expiry);
            clear();
            const controller = new AbortController();
            pending = controller;
            try {
                const result = await fetch('/api/kismet/groups/' + encodeURIComponent(slug) + '/offer', {
                    signal: controller.signal, cache: 'no-store',
                });
                if (controller.signal.aborted) return;
                if (result.status === 401) { setSignIn(true); return; }
                if (!result.ok) return;
                const { offer: current } = await result.json() as { offer: LineOffer | null };
                if (!current || controller.signal.aborted) return;
                const remaining = Date.parse(current.expiresAt) - Date.now();
                if (!(remaining > 0)) return;
                setOffer(current);
                expiry = setTimeout(refresh, Math.min(remaining, 2147483647));
            } catch { /* Browsing remains available during a service interruption. */ }
        }
        dismissed.current = false;
        void refresh();
        window.addEventListener('kismet-guest-changed', refresh);
        window.addEventListener('pageshow', refresh);
        return () => {
            pending?.abort();
            clearTimeout(expiry);
            window.removeEventListener('kismet-guest-changed', refresh);
            window.removeEventListener('pageshow', refresh);
        };
    }, [slug]);
    useEffect(() => {
        if (offer && !dismissed.current) dialog.current?.showModal();
    }, [offer]);
    if (signIn) return <p><a className={styles.offerLink} href="/account/sign-in">Sign in to check your member offer</a></p>;
    if (!offer) return null;
    return <section className={styles.offer} aria-label="Your member offer">
        <div><p className={styles.eyebrow}>Your member offer</p><h2>{offer.name}</h2></div>
        <button className={styles.offerLink} onClick={() => dialog.current?.showModal()}>{offer.value} · See terms</button>
        <dialog ref={dialog} className={styles.awardDialog} aria-labelledby="line-offer-title" onClose={() => { dismissed.current = true; }}>
            <p className={styles.eyebrow}>Your member offer</p><h2 id="line-offer-title">{offer.name}</h2>
            <strong>{offer.value}</strong><p>{offer.conditions}</p><p>{offer.bookBy}</p>
            {offer.note && <p>{offer.note}</p>}
            {offer.href && <p><a className={styles.offerLink} referrerPolicy="no-referrer" href={offer.href}>Explore eligible stays</a></p>}
            <form method="dialog"><button className={styles.offerLink}>Keep exploring</button></form>
        </dialog>
    </section>;
}
