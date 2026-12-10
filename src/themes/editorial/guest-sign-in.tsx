'use client';

import { useRef, useState, type FormEvent } from 'react';
import styles from './guest-sign-in.module.css';
import { createKismetGuestAuthBrowserClient, readKismetKidSid } from '@kismet-tech/sdk/react';

type Auth = Pick<ReturnType<typeof createKismetGuestAuthBrowserClient>, 'challenge' | 'verify'>;

export function GuestSignIn({
    brandName,
    returnHost,
    poweredByLogoUrl,
    googleEnabled = false,
    startGoogle,
    startPasskey,
    enrollPasskey,
    signedInAfterProvider = false,
    onSignedIn,
    auth = createKismetGuestAuthBrowserClient(),
    readSessionAnchor = readKismetKidSid,
}: {
    brandName: string;
    returnHost: string;
    poweredByLogoUrl: string;
    onSignedIn: () => void;
    googleEnabled?: boolean;
    startGoogle?: () => Promise<void>;
    /** Launch the Kismet-hosted continuation when the host supports it. */
    startPasskey?: () => Promise<void>;
    /** Set on a provider return only after the SDK confirms the guest session. */
    signedInAfterProvider?: boolean;
    /** Starts the authenticated SDK passkey flow with intent "enroll". */
    enrollPasskey?: () => Promise<void>;
    auth?: Auth;
    readSessionAnchor?: () => string | null;
}) {
    const pending = useRef<{ challengeId: string; kidSid: string } | null>(null);
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [verified, setVerified] = useState(false);
    const [sent, setSent] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const submitting = useRef(false);
    const emailInput = useRef<HTMLInputElement>(null);
    async function provider(start: () => Promise<void>) {
        if (submitting.current) return;
        submitting.current = true;
        setBusy(true);
        setError('');
        try {
            await start();
        } catch {
            setError(
                verified || signedInAfterProvider
                    ? 'Passkey setup could not be completed. Try again or choose Maybe later.'
                    : 'Sign-in could not be completed. Try again or continue with email.'
            );
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submitting.current) return;
        submitting.current = true;
        setBusy(true);
        setError('');
        try {
            const kidSid = readSessionAnchor();
            if (!kidSid) throw new Error('Your session is starting. Please try again.');
            if (sent) {
                const challenge = pending.current;
                if (!challenge || challenge.kidSid !== kidSid)
                    throw new Error('Please request a new code.');
                await auth.verify(challenge.challengeId, { kidSid, code });
                pending.current = null;
                if (enrollPasskey) setVerified(true);
                else onSignedIn();
            } else {
                const { challengeId } = await auth.challenge({ email: email.trim(), kidSid });
                pending.current = { challengeId, kidSid };
                setSent(true);
            }
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'Sign-in could not be completed. Please try again.'
            );
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }
    if (enrollPasskey && (verified || signedInAfterProvider)) {
        return (
            <section className={styles.card} aria-label="Passkey setup">
                <header className={styles.brand}>{brandName}</header>
                <h2>Add a passkey</h2>
                <p>Save a passkey for your account using your device or password manager.</p>
                {error && <p role="alert">{error}</p>}
                <button type="button" disabled={busy} onClick={() => void provider(enrollPasskey)}>
                    Add a passkey
                </button>
                <button
                    type="button"
                    className={styles.secondary}
                    disabled={busy}
                    onClick={onSignedIn}
                >
                    Maybe later
                </button>
            </section>
        );
    }
    return (
        <section className={styles.card} aria-label={'Sign in to ' + brandName}>
            <header className={styles.brand}>{brandName}</header>
            <h2>{sent ? 'Check your email' : 'Guest sign-in'}</h2>
            <p>
                {sent ? (
                    <>
                        Enter the six-digit code sent to <strong>{email.trim()}</strong>.
                    </>
                ) : (
                    'Access your stays, saved places and membership.'
                )}
            </p>
            {!sent && (googleEnabled || startPasskey) && (
                <div className={styles.providers}>
                    {startPasskey && (
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => void provider(startPasskey)}
                        >
                            Continue with a passkey
                        </button>
                    )}
                    {googleEnabled && (
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                                void provider(
                                    startGoogle ??
                                        (async () => {
                                            const { authorizationUrl } =
                                                await createKismetGuestAuthBrowserClient().startGoogle();
                                            window.location.assign(authorizationUrl);
                                        })
                                )
                            }
                        >
                            Continue with Google
                        </button>
                    )}
                    <span>or</span>
                </div>
            )}
            <form onSubmit={submit}>
                {sent ? (
                    <label key="code">
                        Verification code
                        <input
                            autoFocus
                            required
                            autoComplete="one-time-code"
                            inputMode="numeric"
                            pattern="[0-9]{6}"
                            maxLength={6}
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                        />
                    </label>
                ) : (
                    <label key="email">
                        Email address
                        <input
                            ref={emailInput}
                            required
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </label>
                )}
                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={busy}>
                    {busy ? 'Please wait…' : sent ? 'Sign in' : 'Continue with email'}
                </button>
                {sent && (
                    <button
                        type="button"
                        className={styles.secondary}
                        disabled={busy}
                        onClick={() => {
                            setSent(false);
                            setCode('');
                            setError('');
                            pending.current = null;
                            requestAnimationFrame(() => emailInput.current?.focus());
                        }}
                    >
                        Change email or request another code
                    </button>
                )}
            </form>
            <footer>
                <span>
                    <img src={poweredByLogoUrl} alt="" width="16" height="16" />
                    Kismet
                </span>
                {returnHost !== brandName && <small>Returning to {returnHost}</small>}
            </footer>
        </section>
    );
}
