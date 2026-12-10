'use client';

import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { GuestCheckout, type GuestCheckoutProps } from '@kismet-tech/fixtures';
import { GuestCheckoutProcessorRail } from '@kismet-tech/fixtures/guest-checkout-processor-rails';
import { sendKismetVisitorEvent, trackEvent } from '@kismet-tech/sdk/events';
import styles from './booking.module.css';

const checkoutJourney = {
    emit(name, payload) {
        if (name === 'Checkout Opened' || name === 'Payment Submitted') trackEvent(name, payload);
    },
    onStepComplete(step) {
        const event = step === 'Guest Info Added' ? 'checkout:guest-info' : 'checkout:payment-info';
        sendKismetVisitorEvent(event, {}, { emitter: 'guest-checkout' });
    },
} satisfies {
    emit: NonNullable<GuestCheckoutProps['emit']>;
    onStepComplete: (step: 'Guest Info Added' | 'Payment Info Added') => void;
};

type BookingGuest =
    | { state: 'verification-required'; signIn: ReactNode }
    | { state: 'verified'; displayName: string; savedCard?: { brand: string; last4: string } };

type BookingReceipt = {
    reservationNumber: string;
    capturedMinor: number;
    currency: string;
};

type BookingCheckoutProps = GuestCheckoutProps & {
    surface?: 'page' | 'drawer';
    openLabel?: string;
    guest?: BookingGuest;
    receipt?: BookingReceipt;
};

const neutralAppearance: NonNullable<GuestCheckoutProps['appearance']> = {
    accentColor: '#171717',
    accentInkColor: '#ffffff',
    paperColor: '#ffffff',
    surfaceColor: '#ffffff',
    inkColor: '#171717',
    mutedColor: '#595959',
    lineColor: '#dedede',
    headingFont: 'sans',
    bodyFontFamily: 'system-ui, sans-serif',
    cardRadiusPx: 8,
    controlRadiusPx: 6,
};

export function BookingCheckout({
    surface = 'page',
    openLabel = 'Open checkout',
    guest,
    receipt,
    onPageStateChange,
    appearance,
    ...checkout
}: BookingCheckoutProps) {
    const dialog = useRef<HTMLDialogElement>(null);
    const title = useId();
    const [opened, setOpened] = useState(false);
    const [paymentInFlight, setPaymentInFlight] = useState(false);

    function onCheckoutState(
        state: Parameters<NonNullable<GuestCheckoutProps['onPageStateChange']>>[0]
    ) {
        setPaymentInFlight(state === 'processing' || state === 'requires-action');
        onPageStateChange?.(state);
    }

    const theme = { ...neutralAppearance, ...appearance };
    const style: CSSProperties & { '--checkout-border': string | undefined } = {
        '--checkout-border': theme.lineColor,
        color: theme.inkColor,
        backgroundColor: theme.paperColor,
        fontFamily: theme.bodyFontFamily,
    };
    const dismissalLocked = paymentInFlight && !receipt;
    function renderContent() {
        if (guest?.state === 'verification-required') {
            return (
                <section className={styles.notice}>
                    <p>Verify your email to continue to checkout.</p>
                    {guest.signIn}
                </section>
            );
        }
        if (receipt) {
            const currency = new Intl.NumberFormat('en', {
                style: 'currency',
                currency: receipt.currency,
            });
            const minorUnit = 10 ** (currency.resolvedOptions().maximumFractionDigits ?? 2);
            return (
                <section className={styles.notice} aria-label="Booking receipt">
                    <h2>Booking receipt</h2>
                    <dl>
                        <dt>Reservation</dt>
                        <dd>{receipt.reservationNumber}</dd>
                        <dt>Amount paid</dt>
                        <dd>
                            {currency.format(receipt.capturedMinor / minorUnit)} {receipt.currency}
                        </dd>
                    </dl>
                </section>
            );
        }
        return (
            <>
                {guest?.state === 'verified' && (
                    <section className={styles.notice} aria-label="Verified guest">
                        <strong>{guest.displayName}</strong> · Verified guest
                        {guest.savedCard && (
                            <p>
                                Saved card on account · {guest.savedCard.brand} ending in{' '}
                                {guest.savedCard.last4}
                            </p>
                        )}
                    </section>
                )}
                <GuestCheckout
                    {...checkoutJourney}
                    {...checkout}
                    appearance={theme}
                    placement={surface === 'drawer' ? 'sheet' : checkout.placement}
                    processorRail={checkout.processorRail ?? GuestCheckoutProcessorRail}
                    onPageStateChange={onCheckoutState}
                />
            </>
        );
    }

    return (
        <div className={styles.checkout} style={style}>
            {surface === 'drawer' ? (
                <>
                    <button
                        className={styles.open}
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => {
                            setOpened(true);
                            dialog.current?.showModal();
                        }}
                    >
                        {openLabel}
                    </button>
                    <dialog
                        ref={dialog}
                        className={styles.drawer}
                        aria-labelledby={title}
                        onCancel={(event) => {
                            if (dismissalLocked) event.preventDefault();
                        }}
                    >
                        <header>
                            <h2 id={title}>Checkout</h2>
                            <button
                                type="button"
                                disabled={dismissalLocked}
                                onClick={() => dialog.current?.close()}
                            >
                                Close
                            </button>
                        </header>
                        {opened && renderContent()}
                    </dialog>
                </>
            ) : (
                renderContent()
            )}
        </div>
    );
}
