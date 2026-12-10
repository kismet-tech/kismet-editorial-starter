'use client';

import { useState, useSyncExternalStore } from 'react';
import type { GuestSavesStore } from '@kismet-tech/sdk/react';
import styles from './save-button.module.css';

type ButtonAppearance = {
    disabled?: boolean;
    size?: 'default' | 'icon';
    className?: string;
};

type ControlledSave = ButtonAppearance & {
    saved: boolean;
    onToggleSave: () => Promise<void> | void;
};
type ConnectedSave = ButtonAppearance & { store: GuestSavesStore; slug: string };

export function SaveButton(props: ControlledSave | ConnectedSave) {
    return 'store' in props ? <ConnectedSaveButton {...props} /> : <SaveControl {...props} />;
}

function ConnectedSaveButton({ store, slug, ...appearance }: ConnectedSave) {
    const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
    async function toggle() {
        await store.toggle(slug);
        if (store.getSnapshot().lastWriteError?.slug === slug) throw new Error('Save failed');
    }
    return (
        <SaveControl
            {...appearance}
            disabled={appearance.disabled || !snapshot.hydrated}
            saved={snapshot.slugs.includes(slug)}
            onToggleSave={toggle}
        />
    );
}

function SaveControl({
    saved,
    onToggleSave,
    disabled,
    size = 'default',
    className,
}: ControlledSave) {
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');

    async function toggleSave() {
        setPending(true);
        setError('');
        try {
            await onToggleSave();
        } catch {
            setError('Could not update saved stays. Try again.');
        } finally {
            setPending(false);
        }
    }

    return (
        <>
            <button
                className={className ? styles.button + ' ' + className : styles.button}
                data-size={size}
                type="button"
                aria-label="Save stay"
                aria-pressed={saved}
                aria-busy={pending || undefined}
                disabled={disabled || pending}
                onClick={toggleSave}
            >
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill={saved ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                {size === 'default' && 'Save'}
            </button>
            {error && (
                <span className={styles.feedback} role="alert">
                    {error}
                </span>
            )}
        </>
    );
}
