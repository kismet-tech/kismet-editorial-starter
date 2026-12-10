'use client';

/**
 * Custom Fixtures-first stay selection and TEST booking request UI.
 * Reference: Kismet-SDK/docs/evaluation/decisions.md (D27).
 */
import { StayDatesField } from '@kismet-tech/fixtures';
import { useMemo, useState } from 'react';
import type { VacationRentalCalendar } from '@kismet-tech/sdk';
import { useRouter } from 'next/navigation';
import { createKismetGuestBrowserClient, useStayQuery } from '@kismet-tech/sdk/react';
import { NightlyCalendarStrip } from '@/components/nightly-calendar-strip';
import { RecipeExample } from '@/components/recipes/recipe-example';

interface StayPickerProps {
    readonly product: { readonly slug: string; readonly name: string };
    readonly maxGuests: number | null;
    readonly calendar: VacationRentalCalendar;
    readonly bookingEnabled: boolean;
}

export function StayPicker({ product, maxGuests, calendar, bookingEnabled }: StayPickerProps) {
    const guestBrowserClient = useMemo(() => createKismetGuestBrowserClient(), []);
    const router = useRouter();
    // KIS-20856: the property picker follows the canonical URL, including clearing.
    const [stayQuery, updateStayQuery] = useStayQuery({ router });
    const checkInDate = stayQuery.checkIn ?? '';
    const checkOutDate = stayQuery.checkOut ?? '';
    const guestCount = stayQuery.guests;
    const [bookingStatusMessage, setBookingStatusMessage] = useState('');
    async function createSandboxBookingRequest() {
        setBookingStatusMessage('Creating a TEST request…');
        try {
            const bookingReceipt = await guestBrowserClient.bookingRequest.create(
                product.slug,
                { checkIn: checkInDate, checkOut: checkOutDate, guests: guestCount },
                { idempotencyKey: crypto.randomUUID() }
            );
            setBookingStatusMessage(`TEST request received: ${bookingReceipt.confirmationCode}`);
        } catch (bookingRequestError) {
            setBookingStatusMessage(
                bookingRequestError instanceof Error
                    ? bookingRequestError.message
                    : 'The TEST request could not be created.'
            );
        }
    }

    return (
        <div className="custom-stay-picker">
            <h2>Plan a stay at {product.name}</h2>
            <p className="truth-note">Nightly values are indicative. This is not a quote.</p>
            <NightlyCalendarStrip calendar={calendar} />
            <div className="stay-fields">
                <StayDatesField
                    calendar={calendar}
                    checkIn={checkInDate}
                    checkOut={checkOutDate}
                    onDatesChange={(checkIn, checkOut) =>
                        updateStayQuery({
                            checkIn: checkIn || undefined,
                            checkOut: checkOut || undefined,
                        })
                    }
                />
                <label htmlFor="booking-stay-guests">Guests</label>
                <input
                    id="booking-stay-guests"
                    type="number"
                    min={1}
                    max={maxGuests ?? undefined}
                    value={guestCount}
                    onChange={(event) =>
                        updateStayQuery({ guests: event.currentTarget.valueAsNumber || 1 })
                    }
                />
            </div>
            <RecipeExample recipeId="test-booking-request" className="booking-request-recipe">
                <button
                    className="button button-primary"
                    disabled={!bookingEnabled || !checkInDate || !checkOutDate}
                    onClick={createSandboxBookingRequest}
                    type="button"
                >
                    {bookingEnabled
                        ? 'Create TEST booking request'
                        : 'TEST booking is not configured'}
                </button>
                {bookingStatusMessage ? <p role="status">{bookingStatusMessage}</p> : null}
            </RecipeExample>
        </div>
    );
}
