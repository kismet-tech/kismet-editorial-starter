'use client';

import { useState } from 'react';
import { publicShareUrl } from './share-url';
import styles from './share-button.module.css';

type ShareButtonProps = {
    shareUrl: string;
    title?: string;
    disabled?: boolean;
    size?: 'default' | 'icon';
    className?: string;
};

export function ShareButton({
    shareUrl,
    title,
    disabled,
    size = 'default',
    className,
}: ShareButtonProps) {
    const [copied, setCopied] = useState(false);
    const [manualLink, setManualLink] = useState('');

    const [failed, setFailed] = useState(false);
    async function share() {
        setFailed(false);
        setCopied(false);
        setManualLink('');
        const url = publicShareUrl(shareUrl, window.location.origin);
        if (!url) {
            setFailed(true);
            return;
        }
        const data = { title, url };
        if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
            try {
                await navigator.share(data);
                return;
            } catch (error) {
                if (error instanceof Error && error.name === 'AbortError') return;
            }
        }
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
        } catch {
            setManualLink(url);
        }
    }

    return (
        <>
            <button
                className={className ? styles.button + ' ' + className : styles.button}
                data-size={size}
                type="button"
                aria-label="Share stay"
                disabled={disabled}
                onClick={share}
            >
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M12 16V3m-5 5 5-5 5 5M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" />
                </svg>
                {size === 'default' && 'Share'}
            </button>
            {manualLink && (
                <label className={styles.feedback}>
                    Share link
                    <input
                        autoFocus
                        readOnly
                        value={manualLink}
                        onFocus={(event) => event.target.select()}
                    />
                </label>
            )}
            <span className={styles.feedback} role="status">
                {failed ? 'This link cannot be shared.' : copied ? 'Link copied.' : ''}
            </span>
        </>
    );
}
