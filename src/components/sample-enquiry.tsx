'use client';

import { useRef, useState, type FormEvent } from 'react';

export function SampleEnquiry() {
    const pending = useRef(false);
    const [busy, setBusy] = useState(false);
    const [confirmation, setConfirmation] = useState('');
    const [error, setError] = useState('');
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending.current) return;
        pending.current = true;
        setBusy(true);
        setError('');
        setConfirmation('');
        const fields = new FormData(event.currentTarget);
        try {
            const response = await fetch('/api/sample-enquiry', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: fields.get('email'),
                    message: fields.get('message'),
                }),
            });
            const result = await response.json();
            if (!response.ok || result.sample !== true)
                throw new Error('Your sample enquiry was not accepted. Please retry.');
            setConfirmation(result.message);
        } catch {
            setError('Your sample enquiry was not accepted. Please retry.');
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }
    return (
        <div>
            <p>Local sample only. Nothing entered here is sent to a manager or stored.</p>
            <form onSubmit={submit}>
                <label htmlFor="sample-enquiry-email">Email</label>
                <input
                    id="sample-enquiry-email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                />
                <label htmlFor="sample-enquiry-message">Message</label>
                <textarea id="sample-enquiry-message" name="message" required maxLength={2000} />
                <button type="submit" disabled={busy}>
                    {busy ? 'Submitting…' : 'Submit sample enquiry'}
                </button>
            </form>
            {confirmation && <p role="status">{confirmation}</p>}
            {error && <p role="alert">{error}</p>}
        </div>
    );
}
