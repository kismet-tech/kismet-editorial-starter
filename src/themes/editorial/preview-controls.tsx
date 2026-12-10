'use client';
import { useState } from 'react';
export function PreviewControls({
    heading = 'Stay in touch',
    inventoryLabel = 'Preview inventory',
}: {
    heading?: string;
    inventoryLabel?: string;
}) {
    const [submitted, setSubmitted] = useState(false);
    return (
        <section>
            <p>{inventoryLabel} · PMS disconnected</p>
            <h2>{heading}</h2>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                }}
            >
                <label>
                    Email{' '}
                    <input
                        type="email"
                        required
                        placeholder="guest@example.com"
                        onChange={() => setSubmitted(false)}
                    />
                </label>{' '}
                <button type="submit">Preview signup</button>
            </form>
            <p role="status">
                {submitted
                    ? 'Preview complete. No subscription was created.'
                    : 'Sample form · no emails sent.'}
            </p>
        </section>
    );
}
