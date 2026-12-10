'use client';

import { useEffect, useRef, useState } from 'react';
import type {
    GuestMembershipEnrollment,
    GuestMembershipJoinInput,
    GuestMembershipJoin,
} from '@kismet-tech/sdk/entities';
import styles from './guest-membership.module.css';

export function GuestMembership({
    enrollment,
    join,
    onJoined,
}: {
    enrollment: GuestMembershipEnrollment;
    join: (input: GuestMembershipJoinInput) => Promise<GuestMembershipJoin>;
    onJoined: (receipt: GuestMembershipJoin) => void;
}) {
    return (
        <Enrollment
            key={JSON.stringify([enrollment.guestId, enrollment.disclosureHash])}
            enrollment={enrollment}
            join={join}
            onJoined={onJoined}
        />
    );
}

function Enrollment({ enrollment, join, onJoined }: Parameters<typeof GuestMembership>[0]) {
    const { disclosure, membership } = enrollment;
    const [accepted, setAccepted] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [active, setActive] = useState(false);
    const attempt = useRef('');
    const sending = useRef(false);
    const mounted = useRef(false);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);
    const isMember = active || membership.status === 'ACTIVE';
    return (
        <section className={styles.card} aria-label="Guest membership">
            <small>{disclosure.collection.name}</small>
            <h2>{disclosure.membership.name}</h2>
            <p>{disclosure.membership.description}</p>
            {isMember ? (
                <strong role="status">Active member</strong>
            ) : !disclosure.membership.available ? (
                <p>Enrollment is currently unavailable.</p>
            ) : (
                <form
                    onSubmit={async (event) => {
                        event.preventDefault();
                        if (!accepted || sending.current) return;
                        sending.current = true;
                        setBusy(true);
                        setError('');
                        try {
                            attempt.current ||= crypto.randomUUID();
                            const receipt = await join({
                                accepted: true,
                                expectedGuestId: enrollment.guestId,
                                disclosureVersion: disclosure.version,
                                disclosureHash: enrollment.disclosureHash,
                                idempotencyKey: attempt.current,
                            });
                            if (!mounted.current) return;
                            if (receipt.membership.status !== 'ACTIVE') throw new Error();
                            setActive(true);
                            onJoined(receipt);
                        } catch {
                            setError('Membership could not be confirmed. Please try again.');
                        } finally {
                            sending.current = false;
                            setBusy(false);
                        }
                    }}
                >
                    <p>{disclosure.text}</p>
                    {disclosure.notice && <p>{disclosure.notice}</p>}
                    <a href={disclosure.membership.termsUrl}>Membership terms</a>
                    <label>
                        <input
                            type="checkbox"
                            required
                            checked={accepted}
                            disabled={busy}
                            onChange={(event) => setAccepted(event.target.checked)}
                        />
                        I agree to the membership terms.
                    </label>
                    <button disabled={!accepted || busy}>
                        {busy ? 'Joining…' : 'Join for free'}
                    </button>
                    {error && <p role="alert">{error}</p>}
                </form>
            )}
        </section>
    );
}
