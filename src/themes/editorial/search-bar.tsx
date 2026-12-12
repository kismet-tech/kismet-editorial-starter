'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { StayDatesCalendar } from '@kismet-tech/fixtures';
import {
    KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS,
    stayQueryToSearchParams,
    useStayQuery,
} from '@kismet-tech/sdk/react';
import { sendKismetVisitorEvent } from '@kismet-tech/sdk/events';
import { searchLabels } from './search-labels';
import styles from './search-bar.module.css';

type Props = {
    initialGroup?: string;
    groups: readonly { id: string; slug: string; name: string }[];
    navigate?: (path: string) => void;
    stayRouter?: NonNullable<Parameters<typeof useStayQuery>[0]>['router'];
    labels?: typeof searchLabels;
};

const dateFormat = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
});

export function StaySearchBar({ groups, initialGroup, navigate, stayRouter, labels = searchLabels }: Props) {
    const [stay, setStay] = useStayQuery({ router: stayRouter });
    const [draftGroup, setDraftGroup] = useState<string>();
    const selectedGroup = initialGroup ? (draftGroup ?? initialGroup) : (stay.group ?? '');
    const [ask, setAsk] = useState(false);
    const [dateField, setDateField] = useState<'arrival' | 'departure' | null>(null);
    const [draft, setDraft] = useState<{ arrival: string; range: string } | null>(null);
    const [missingDeparture, setMissingDeparture] = useState(false);
    const arrivalButton = useRef<HTMLButtonElement>(null);
    const departureButton = useRef<HTMLButtonElement>(null);
    const calendar = useRef<HTMLElement>(null);
    const queryInput = useRef<HTMLInputElement>(null);
    const id = useId();
    const committedRange = `${stay.checkIn ?? ''}:${stay.checkOut ?? ''}`;
    const pendingArrival = draft?.range === committedRange ? draft.arrival : undefined;

    useEffect(() => {
        if (!dateField) return;
        function dismiss(event: PointerEvent) {
            if (
                !(event.target instanceof Node) ||
                calendar.current?.contains(event.target) ||
                arrivalButton.current?.contains(event.target) ||
                departureButton.current?.contains(event.target)
            ) {
                return;
            }
            setDateField(null);
        }
        document.addEventListener('pointerdown', dismiss);
        return () => document.removeEventListener('pointerdown', dismiss);
    }, [dateField]);

    useEffect(() => {
        if (ask) queryInput.current?.focus();
    }, [ask]);

    useEffect(() => {
        if (dateField) calendar.current?.focus();
    }, [dateField]);

    function closeCalendar() {
        (dateField === 'arrival' ? arrivalButton : departureButton).current?.focus();
        setDateField(null);
    }

    function pickDates(checkIn: string, checkOut: string) {
        if (checkIn && !checkOut) {
            setDraft({ arrival: checkIn, range: committedRange });
            return;
        }
        setDraft(null);
        setMissingDeparture(false);
        setStay({ checkIn: checkIn || undefined, checkOut: checkOut || undefined });
        closeCalendar();
    }

    function openResults(path: string, event: FormEvent<HTMLFormElement>) {
        if (!(event.nativeEvent as SubmitEvent & { agentInvoked?: boolean }).agentInvoked) {
            sendKismetVisitorEvent('search:submit', {}, { emitter: 'search-bar' });
        }
        if (navigate) navigate(path);
        else window.location.assign(path);
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        if (ask) {
            const q = String(fields.get('q') ?? '').trim();
            if (q) {
                const params = new URLSearchParams({ q });
                for (const [key, value] of stayQueryToSearchParams({ ...stay, group: selectedGroup || undefined })) {
                    if (key !== 'q') params.append(key, value);
                }
                openResults(`/properties/discover?${params}`, event);
            }
            return;
        }
        if (pendingArrival) {
            setMissingDeparture(true);
            setDateField('departure');
            return;
        }
        const params = stayQueryToSearchParams({
            ...stay,
            checkIn: String(fields.get('checkIn') || '') || undefined,
            checkOut: String(fields.get('checkOut') || '') || undefined,
            group: String(fields.get('group') || '') || undefined,
            guests: Number(fields.get('guests')) || 2,
        });
        const query = params.toString();
        openResults(query ? `/properties?${query}` : '/properties', event);
    }

    const dateFields = [
        { name: 'arrival', value: pendingArrival ?? stay.checkIn, ref: arrivalButton },
        {
            name: 'departure',
            value: pendingArrival ? undefined : stay.checkOut,
            ref: departureButton,
        },
    ] as const;

    return (
        <form
            className={styles.search}
            action={ask ? '/properties/discover' : '/properties/'}
            data-kismet-contract={ask ? undefined : 'stay-query'}
            onSubmit={submit}
            onKeyDown={(event) => {
                if (event.key === 'Escape' && dateField) {
                    event.preventDefault();
                    closeCalendar();
                }
            }}
            {...(!ask && KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.staySearch.formAttributes)}
        >
            <div className={styles.searchRow} data-ask={ask ? '' : undefined}>
                {ask ? (
                    <label className={`${styles.searchField} ${styles.askField}`}>
                        <span>{labels.ask}</span>
                        <input
                            ref={queryInput}
                            name="q"
                            placeholder={labels.askPlaceholder}
                            maxLength={200}
                            required
                        />
                    </label>
                ) : (
                    <>
                        <label className={`${styles.searchField} ${styles.destinationField}`}>
                            <span id={`${id}-destination`}>{labels.destination}</span>
                            <select
                                className={styles.destinationSelect}
                                name="group"
                                aria-labelledby={`${id}-destination`}
                                value={selectedGroup}
                                onChange={(event) => {
                                    const value = event.currentTarget.value;
                                    if (initialGroup) setDraftGroup(value);
                                    else setStay({ group: value || undefined });
                                }}
                            >
                                <option value="">{labels.anywhere}</option>
                                {groups.map((group) => (
                                    <option key={group.id} value={group.slug}>
                                        {group.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <input type="hidden" name="checkIn" value={stay.checkIn ?? ''} />
                        <input type="hidden" name="checkOut" value={stay.checkOut ?? ''} />
                        {dateFields.map(({ name, value, ref }) => (
                            <button
                                className={`${styles.searchField} ${styles.dateField}`}
                                key={name}
                                ref={ref}
                                type="button"
                                aria-expanded={dateField === name}
                                aria-controls={`${id}-calendar`}
                                onClick={() => setDateField(dateField === name ? null : name)}
                            >
                                <span>{labels[name]}</span>
                                <strong>
                                    {value
                                        ? dateFormat.format(new Date(`${value}T12:00:00Z`))
                                        : labels.addDate}
                                </strong>
                            </button>
                        ))}
                        <label className={`${styles.searchField} ${styles.guestField}`}>
                            <span>{labels.guests}</span>
                            <input
                                name="guests"
                                type="number"
                                min={1}
                                max={16}
                                required
                                value={stay.guests}
                                onChange={(event) =>
                                    setStay({ guests: event.currentTarget.valueAsNumber || 1 })
                                }
                                {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.staySearch
                                    .guestsParameters}
                            />
                        </label>
                    </>
                )}
                <div className={styles.searchActions}>
                    <button
                        type="button"
                        className={styles.askButton}
                        aria-label={labels.ask}
                        aria-pressed={ask}
                        onClick={() => {
                            if (pendingArrival) {
                                setMissingDeparture(true);
                                setDateField('departure');
                                return;
                            }
                            setDateField(null);
                            setAsk(!ask);
                        }}
                    >
                        <span aria-hidden="true">✦</span>
                    </button>
                    <button className={styles.searchButton} type="submit">
                        {labels.submit}
                    </button>
                </div>
            </div>
            {!ask && dateField && (
                <section
                    ref={calendar}
                    className={styles.calendar}
                    id={`${id}-calendar`}
                    role="dialog"
                    tabIndex={-1}
                    aria-labelledby={`${id}-calendar-title`}
                >
                    <h3 id={`${id}-calendar-title`}>{labels.selectDates}</h3>
                    {missingDeparture && <p role="alert">{labels.incompleteDates}</p>}
                    <StayDatesCalendar
                        checkIn={
                            pendingArrival ??
                            (dateField === 'departure' ? (stay.checkIn ?? '') : '')
                        }
                        checkOut=""
                        onDatesChange={pickDates}
                    />
                    <div className={styles.calendarActions}>
                        <button type="button" onClick={() => pickDates('', '')}>
                            {labels.clearDates}
                        </button>
                        <button type="button" onClick={closeCalendar}>
                            {labels.closeDates}
                        </button>
                    </div>
                </section>
            )}
        </form>
    );
}
