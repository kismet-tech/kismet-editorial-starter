'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { startPartnerPasskey } from '@/lib/kismet/partner-passkey';
import { GuestAccountCardTrigger } from './guest-account/guest-account-card-trigger';
import type { GuestSelf } from '@kismet-tech/sdk/contracts';
import {
    EMPTY_WL_LINK_CONTEXT,
    resolveEntityHref,
    type WlLinkContext,
} from '@kismet-tech/sdk/links';
import { useKismetActionReadiness } from '@kismet-tech/sdk/react';
import { guestSavesStoreForCollection } from './guest-saves/use-guest-saves';
import {
    KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS,
    createKismetGuestAuthBrowserClient,
    createKismetGuestBrowserClient,
    readKismetKidSid,
    type KismetGuestAuthBrowserChallenge,
} from '@kismet-tech/sdk/react';

/** Phase 1K hydration contract and Phase 3B guest surface: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
function message(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export function GuestAccountControl({
    enabled,
    initiallyOpen = false,
    googleEnabled = false,
    passkeyEnabled = false,
    allowRecipeFixtureAnchor = false,
    showUnavailableState = false,
    siteName,
    suggestedVacationRentalSlug,
    links = EMPTY_WL_LINK_CONTEXT,
    collectionSlug,
    triggerVariant = 'text',
}: {
    enabled: boolean;
    initiallyOpen?: boolean;
    googleEnabled?: boolean;
    passkeyEnabled?: boolean;
    allowRecipeFixtureAnchor?: boolean;
    showUnavailableState?: boolean;
    siteName: string;
    suggestedVacationRentalSlug?: string;
    /** KIS-18819: the site's declared routes, for saved-stay links. */
    links?: WlLinkContext;
    /** KIS-20211: the page's guest saves store (shared with Fixtures hearts); absent for sample data. */
    collectionSlug?: string;
    /** 'card': the menu drawer's profile card (buckhorn-hollow-site, KIS-22623); 'text': a plain link-style trigger. */
    triggerVariant?: 'text' | 'card';
}) {
    const auth = useMemo(() => createKismetGuestAuthBrowserClient(), []);
    const guest = useMemo(() => createKismetGuestBrowserClient(), []);
    const guestSavesStore = useMemo(
        () => (collectionSlug ? guestSavesStoreForCollection(collectionSlug) : null),
        [collectionSlug]
    );
    const saveStay = (vacationRentalSlug: string) =>
        guestSavesStore
            ? guestSavesStore.save(vacationRentalSlug)
            : guest.saves.save(vacationRentalSlug);
    const removeStay = (vacationRentalSlug: string) =>
        guestSavesStore
            ? guestSavesStore.remove(vacationRentalSlug)
            : guest.saves.remove(vacationRentalSlug);
    const guestAuthActionReadiness = useKismetActionReadiness();
    const [open, setOpen] = useState(initiallyOpen);
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [kidSid, setKidSid] = useState<string | null>(null);
    const [challenge, setChallenge] = useState<KismetGuestAuthBrowserChallenge | null>(null);
    const [offerEnrollment, setOfferEnrollment] = useState(false);
    const [account, setAccount] = useState<GuestSelf | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!enabled) return;
        let active = true;
        void auth
            .session()
            .then(async (session) => {
                if (!active || !session.signedIn) return;
                // Carries this device's signed-out hearts into the account before listing it.
                await guestSavesStore?.setSignedIn(true);
                const [self] = await Promise.all([guest.getSelf(), guest.saves.list()]);
                if (active) {
                    setAccount(self);
                    if (initiallyOpen && passkeyEnabled && location.hash === '#add-passkey') {
                        setOfferEnrollment(true);
                        history.replaceState(history.state, '', location.pathname + location.search);
                    }
                }
            })
            .catch(() => {
                // Guest utility is optional and must never break anonymous browsing.
            });
        return () => {
            active = false;
        };
    }, [auth, enabled, guest, guestSavesStore, initiallyOpen, passkeyEnabled]);

    if (!enabled)
        return showUnavailableState ? (
            <div className="account-unavailable">
                <strong>Guest account preview</strong>
                <p>
                    Sign-in and saved stays become available when the sandbox guest API variables
                    are configured.
                </p>
            </div>
        ) : null;

    async function begin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        await challengeGuestSession(event.currentTarget);
    }

    async function challengeGuestSession(challengeFormElement: HTMLFormElement) {
        setError(null);
        const submittedEmailAddress = new FormData(challengeFormElement).get('email');
        const emailAddress =
            typeof submittedEmailAddress === 'string' ? submittedEmailAddress : email;
        setEmail(emailAddress);
        const anchor = allowRecipeFixtureAnchor ? 'kid_RECIPE01' : readKismetKidSid();
        if (!anchor) {
            setError('Your secure browsing session is still starting. Try again.');
            return;
        }
        setBusy(true);
        try {
            setKidSid(anchor);
            setChallenge(await auth.challenge({ email: emailAddress, kidSid: anchor }));
        } catch (cause) {
            setError(message(cause));
        } finally {
            setBusy(false);
        }
    }

    async function verify(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!challenge || !kidSid) return;
        setBusy(true);
        setError(null);
        try {
            await auth.verify(challenge.challengeId, { code, kidSid });
            await guestSavesStore?.setSignedIn(true);
            setAccount(await guest.getSelf());
            window.dispatchEvent(new Event('kismet-guest-changed'));
            setOfferEnrollment(passkeyEnabled);
            setChallenge(null);
            setCode('');
        } catch (cause) {
            setError(message(cause));
        } finally {
            setBusy(false);
        }
    }

    async function signOut() {
        setBusy(true);
        setError(null);
        try {
            await auth.logout();
            await guestSavesStore?.setSignedIn(false);
            setAccount(null);
            window.dispatchEvent(new Event('kismet-guest-changed'));
            setOfferEnrollment(false);
            setOpen(false);
            setChallenge(null);
            setEmail('');
        } catch (cause) {
            setError(message(cause));
        } finally {
            setBusy(false);
        }
    }

    async function launchPasskey(intent: 'sign-in' | 'enroll') {
        setBusy(true);
        setError(null);
        try {
            await startPartnerPasskey(intent);
        } catch {
            setError('Passkeys are unavailable right now. Please try again.');
            setBusy(false);
        }
    }

    if (account) {
        return (
            <>
                {triggerVariant === 'card' ? (
                    <GuestAccountCardTrigger account={account} onOpen={() => setOpen(true)} />
                ) : (
                    <button
                        className="account-trigger"
                        data-kismet-action-id="guest-auth:open"
                        type="button"
                        onClick={() => setOpen(true)}
                    >
                        {account.identity.displayName ?? account.identity.email ?? 'Account'}
                    </button>
                )}
                {open ? (
                    <div
                        className="account-login-scrim"
                        role="presentation"
                        onMouseDown={() => setOpen(false)}
                    >
                        <section
                            aria-labelledby="guest-account-title"
                            aria-modal="true"
                            className="account-login"
                            role="dialog"
                            onMouseDown={(event) => event.stopPropagation()}
                        >
                            <header>
                                <div>
                                    <p className="eyebrow">Guest account</p>
                                    <h2 id="guest-account-title">
                                        {account.identity.displayName ?? 'Your coastal stays'}
                                    </h2>
                                </div>
                                <button
                                    aria-label="Close account"
                                    type="button"
                                    onClick={() => setOpen(false)}
                                >
                                    ×
                                </button>
                            </header>
                            {passkeyEnabled &&
                                account.memberships
                                    .filter(
                                        (m) =>
                                            m.collection.slug === collectionSlug &&
                                            m.status === 'ACTIVE'
                                    )
                                    .map((m) => (
                                        <section key={m.collection.id} aria-label="Your membership">
                                            <h3>{m.collection.name}</h3>
                                            <p>Active member{m.tier ? ' · ' + m.tier : ''}</p>
                                        </section>
                                    ))}
                            {passkeyEnabled && (
                                <section aria-label="Passkey settings">
                                {offerEnrollment && (
                                    <>
                                        <h3>Make your next sign-in easier</h3>
                                        <p>Save a passkey for this account using your device or password manager.</p>
                                    </>
                                )}
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void launchPasskey('enroll')}
                                >
                                    Add a passkey
                                </button>
                                {offerEnrollment && <button type="button" disabled={busy} onClick={() => setOfferEnrollment(false)}>Maybe later</button>}
                                </section>
                            )}
                            <div className="account-saves">
                                <h3>Saved stays</h3>
                                {account.saves.data.length ? (
                                    <ul>
                                        {account.saves.data.map((savedStay) => (
                                            <li key={savedStay.id}>
                                                {(() => {
                                                    const savedStayHref = resolveEntityHref(
                                                        {
                                                            entity: {
                                                                type: 'vacation_rental',
                                                                slug: savedStay.vacationRental.slug,
                                                            },
                                                        },
                                                        { links }
                                                    );
                                                    return savedStayHref ? (
                                                        <a href={savedStayHref}>
                                                            {savedStay.vacationRental.name}
                                                        </a>
                                                    ) : (
                                                        <span>{savedStay.vacationRental.name}</span>
                                                    );
                                                })()}
                                                <button
                                                    data-kismet-action-id="guest-save:remove"
                                                    type="button"
                                                    onClick={() => {
                                                        void removeStay(
                                                            savedStay.vacationRental.slug
                                                        )
                                                            .then(() => guest.getSelf())
                                                            .then(setAccount)
                                                            .catch((cause) =>
                                                                setError(message(cause))
                                                            );
                                                    }}
                                                >
                                                    Remove
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p>No saved stays yet.</p>
                                )}
                                {suggestedVacationRentalSlug ? (
                                    <button
                                        className="button button-secondary"
                                        data-kismet-action-id="guest-save:add"
                                        type="button"
                                        onClick={() => {
                                            void saveStay(suggestedVacationRentalSlug)
                                                .then(() => guest.getSelf())
                                                .then(setAccount)
                                                .catch((cause) => setError(message(cause)));
                                        }}
                                    >
                                        Save demonstration stay
                                    </button>
                                ) : null}
                            </div>
                            {error ? (
                                <p className="account-login-error" role="alert">
                                    {error}
                                </p>
                            ) : null}
                            <button
                                className="button button-secondary"
                                data-kismet-action-id="guest-auth:logout"
                                disabled={busy}
                                type="button"
                                onClick={() => void signOut()}
                            >
                                Sign out
                            </button>
                        </section>
                    </div>
                ) : null}
            </>
        );
    }

    return (
        <>
            {triggerVariant === 'card' ? (
                <GuestAccountCardTrigger account={null} onOpen={() => setOpen(true)} />
            ) : (
                <button
                    className="account-trigger"
                    data-kismet-action-id="guest-auth:open"
                    type="button"
                    onClick={() => setOpen(true)}
                >
                    Sign in
                </button>
            )}
            {open ? (
                <div
                    className="account-login-scrim"
                    role="presentation"
                    onMouseDown={() => setOpen(false)}
                >
                    <section
                        aria-labelledby="account-login-title"
                        aria-modal="true"
                        className="account-login"
                        role="dialog"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <header>
                            <div>
                                <p className="eyebrow">
                                    {challenge?.branding.displayName ?? siteName}
                                </p>
                                <h2 id="account-login-title">
                                    {challenge ? 'Check your email' : 'Welcome back'}
                                </h2>
                            </div>
                            <button
                                aria-label="Close sign in"
                                data-kismet-action-id="guest-auth:close"
                                type="button"
                                onClick={() => setOpen(false)}
                            >
                                ×
                            </button>
                        </header>
                        {error ? (
                            <p className="account-login-error" role="alert">
                                {error}
                            </p>
                        ) : null}
                        {!challenge ? (
                            <form
                                onSubmit={begin}
                                {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.requestSignInCode
                                    .formAttributes}
                            >
                                <p>
                                    Sign in to see saved homes and complete a TEST booking without
                                    leaving this site.
                                </p>
                                {passkeyEnabled && (
                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => void launchPasskey('sign-in')}
                                    >
                                        Continue with a passkey
                                    </button>
                                )}
                                {googleEnabled && (
                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={async () => {
                                            setBusy(true);
                                            setError(null);
                                            try {
                                                const { authorizationUrl } =
                                                    await auth.startGoogle();
                                                window.location.assign(authorizationUrl);
                                            } catch {
                                                setBusy(false);
                                                setError(
                                                    'Google sign-in is unavailable. Please try email.'
                                                );
                                            }
                                        }}
                                    >
                                        Continue with Google
                                    </button>
                                )}
                                <label htmlFor="guest-email">Email address</label>
                                <input
                                    key="guest-email-input"
                                    id="guest-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    defaultValue={email}
                                    {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.requestSignInCode
                                        .emailParameters}
                                />
                                <button
                                    {...guestAuthActionReadiness}
                                    data-kismet-action-id="guest-auth:challenge"
                                    disabled={busy}
                                    type="submit"
                                >
                                    {busy ? 'Sending…' : 'Email me a code'}
                                </button>
                            </form>
                        ) : (
                            <form
                                onSubmit={verify}
                                {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.verifySignInCode
                                    .formAttributes}
                            >
                                <p>Enter the six-digit code sent to {email}.</p>
                                <label htmlFor="guest-code">Verification code</label>
                                <input
                                    key="guest-code-input"
                                    id="guest-code"
                                    name="code"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    maxLength={6}
                                    pattern="[0-9]{6}"
                                    required
                                    value={code}
                                    onChange={(event) =>
                                        setCode(event.target.value.replace(/\D/g, ''))
                                    }
                                    {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.verifySignInCode
                                        .codeParameters}
                                />
                                <button
                                    data-kismet-action-id="guest-auth:verify"
                                    disabled={busy || code.length !== 6}
                                    type="submit"
                                >
                                    {busy ? 'Checking…' : 'Sign in'}
                                </button>
                                <button
                                    className="account-login-link"
                                    data-kismet-action-id="guest-auth:reset"
                                    type="button"
                                    onClick={() => setChallenge(null)}
                                >
                                    Use a different email
                                </button>
                            </form>
                        )}
                    </section>
                </div>
            ) : null}
        </>
    );
}
