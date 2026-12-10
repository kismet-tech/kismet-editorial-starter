'use client';
import {
    type BookableProductStayPicker,
    StayDatesCalendar,
    evaluateBookableProductStay,
} from '@kismet-tech/fixtures';
import type { ComponentProps } from 'react';
import { useCalendarMonths } from './use-calendar-months';
import styles from './stay-picker.module.css';
type PickerProps = ComponentProps<typeof BookableProductStayPicker>;
type StayRate = { checkIn: string; checkOut: string; guests: number; formattedTotal: string };

const reasonCopy: Record<
    Extract<ReturnType<typeof evaluateBookableProductStay>, { valid: false }>['reason'],
    string
> = {
    dates_required: 'Choose check-in and check-out dates.',
    invalid_date_range: 'Choose a check-out date after check-in.',
    invalid_guest_count: 'Add at least one guest.',
    over_capacity: 'This stay exceeds the listed guest capacity.',
    outside_calendar: 'Those dates are outside the synchronized calendar.',
    check_in_not_allowed: 'Check-in is not offered on the selected arrival date.',
    check_out_not_allowed: 'Check-out is not offered on the selected departure date.',
    minimum_stay_not_met: 'The selected dates do not meet the minimum stay.',
    unavailable_night: 'At least one selected night is unavailable.',
};

export function StayPicker({ rate, ...props }: PickerProps & { rate?: StayRate | null }) {
    const { container, months } = useCalendarMonths();
    const { checkIn, checkOut, guests, calendar, maxGuests } = props;
    const selection = { checkIn, checkOut, guests };
    const verdict = evaluateBookableProductStay(calendar, selection, maxGuests);
    const matches =
        rate?.checkIn === props.checkIn &&
        rate.checkOut === props.checkOut &&
        rate.guests === props.guests;
    return (
        <div ref={container} className={styles.picker} data-months={months}>
            <section
                className={`kismet-fixture-stay-picker ${props.className ?? ''}`.trim()}
                aria-label={`Choose a stay at ${props.productName}`}
            >
                <div className="kismet-fixture-stay-picker__heading">
                    <h2>Choose dates</h2>
                </div>

                <StayDatesCalendar
                    checkIn={checkIn}
                    checkOut={checkOut}
                    calendar={calendar}
                    onDatesChange={props.onDatesChange}
                    monthCount={months}
                />

                <div className="kismet-fixture-stay-picker__fields">
                    <label>
                        <span>Check-in</span>
                        <output>{checkIn || 'Choose a date'}</output>
                    </label>
                    <label>
                        <span>Check-out</span>
                        <output>{checkOut || 'Choose a date'}</output>
                    </label>
                    <label>
                        <span>Guests</span>
                        <input
                            type="number"
                            min={1}
                            max={maxGuests ?? undefined}
                            step={1}
                            value={guests}
                            onChange={(event) =>
                                props.onGuestsChange(event.currentTarget.valueAsNumber)
                            }
                            inputMode="numeric"
                        />
                    </label>
                </div>

                <p
                    className={`kismet-fixture-stay-picker__status ${verdict.valid ? 'is-valid' : ''}`.trim()}
                    aria-live="polite"
                >
                    {verdict.valid
                        ? `${verdict.nights} ${verdict.nights === 1 ? 'night' : 'nights'} selected.`
                        : reasonCopy[verdict.reason]}
                </p>

                <button
                    className="kismet-fixture-stay-picker__continue"
                    type="button"
                    disabled={!verdict.valid}
                    onClick={() => {
                        if (verdict.valid) props.onContinue(selection);
                    }}
                >
                    {props.continueLabel ?? 'Continue to secure booking'}
                </button>
            </section>
            {matches && (
                <p className={styles.total} aria-live="polite">
                    Stay total · {rate.formattedTotal}
                </p>
            )}
            <p className={styles.note}>
                Calendar prices are estimates. Your total is confirmed at checkout.
            </p>
        </div>
    );
}
