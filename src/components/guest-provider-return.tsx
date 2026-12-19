'use client';
import Link from '@/components/site-link';
import { useEffect, useRef, useState } from 'react';
import { createKismetGuestAuthBrowserClient } from '@kismet-tech/sdk/react';
import { completePartnerPasskey } from '@/lib/kismet/partner-passkey';

export function GuestProviderReturn({ provider }: { provider: 'google' | 'passkey' }) {
    const consumed = useRef(false);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        if (consumed.current) return;
        consumed.current = true;
        const proof = new URLSearchParams(location.hash.slice(1));
        history.replaceState(history.state, '', location.pathname);
        async function complete() {
            const field = provider === 'google' ? 'kismet_auth_code' : 'code';
            const code = proof.get(field),
                state = proof.get('state');
            if (
                proof.has('error') ||
                proof.has('kismet_auth_error') ||
                proof.getAll(field).length !== 1 ||
                proof.getAll('state').length !== 1 ||
                !code ||
                !state
            )
                throw new Error();
            if (provider === 'passkey') await completePartnerPasskey(code, state);
            else {
                const auth = createKismetGuestAuthBrowserClient();
                await auth.completeGoogle({ code, state });
                if (!(await auth.session()).signedIn) throw new Error();
            }
            location.replace(provider === 'google' ? '/account#add-passkey' : '/account');
        }
        void complete().catch(() => setFailed(true));
    }, [provider]);
    return (
        <main className="section shell">
            {failed ? (
                <>
                    <p role="alert">Sign-in could not be completed.</p>
                    <Link href="/account">Return to your account</Link>
                </>
            ) : (
                <p role="status">Opening your account…</p>
            )}
        </main>
    );
}
