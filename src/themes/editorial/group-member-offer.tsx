'use client';

import { useEffect, useRef, useState } from 'react';
import { EmailCapturePopup } from '@kismet-tech/fixtures';
import { MemberRate } from '@/themes/editorial/member-rate';
import type { KismetGroupDetail } from '@/lib/kismet/data';
import styles from './group.module.css';

type Landing = NonNullable<KismetGroupDetail['landingPage']>;

export function MemberOffer({ campaign, pathname }: { campaign: Landing; pathname: string }) {
    const { offer } = campaign;
    const [revision, setRevision] = useState(0);
    const [showSample, setShowSample] = useState(false);
    const sample = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (showSample) sample.current?.focus();
    }, [showSample]);
    const money = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: offer.sample.currency,
        maximumFractionDigits: 0,
    });
    function openOffer() {
        setShowSample(false);
        setRevision((value) => value + 1);
    }
    return (
        <>
            <button className={styles.offerLink} onClick={openOffer}>
                Explore the member rate <span aria-hidden="true">↗</span>
            </button>
            {showSample ? (
                <div ref={sample} tabIndex={-1} className={styles.sample} role="status">
                    <MemberRate
                        showComparison
                        rate={{
                            state: 'priced',
                            label: 'Example member rate',
                            price: {
                                original: money.format(offer.sample.publicNightlyMinor / 100),
                                current: money.format(offer.sample.memberNightlyMinor / 100),
                                detail: 'per night · illustrative, before taxes and fees',
                            },
                        }}
                    />
                </div>
            ) : (
                <EmailCapturePopup
                    key={revision}
                    pathname={pathname}
                    routes={[pathname]}
                    storageKey={'line-member-preview:' + offer.scope.lineId}
                    timedDelayMilliseconds={0}
                    snoozeDays={offer.popup.snoozeDays}
                    forceOpen={revision > 0}
                    image={offer.image}
                    headline={{ lead: offer.title }}
                    eyebrow={offer.description}
                    consentDisclosure={{
                        text: 'Campaign preview. Use guest@example.com to see an example rate. No email is sent.',
                    }}
                    emailPlaceholder="guest@example.com"
                    submitLabel="Preview member rate"
                    dismissLabel={offer.popup.dismissLabel ?? 'Keep exploring'}
                    onSubmitEmail={async ({ email }) => {
                        if (email.toLowerCase() !== 'guest@example.com')
                            return { ok: false, message: 'Use guest@example.com for this preview.' };
                        setShowSample(true);
                        // The preview never enrolls a guest or reports a successful email capture.
                        return { ok: false };
                    }}
                />
            )}
        </>
    );
}
