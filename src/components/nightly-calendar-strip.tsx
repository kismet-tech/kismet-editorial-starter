/**
 * nightly-calendar recipe surface: each returned night with its exact date,
 * availability and indicative rate bound to the API field (never a quote).
 * Shared by the rates page (the declared showcase route) and StayPicker.
 */
import type { VacationRentalCalendar } from '@kismet-tech/sdk';
import { Kismet } from '@kismet-tech/sdk/react';

export function NightlyCalendarStrip({
    calendar,
    visibleNightCount = 7,
}: {
    readonly calendar: VacationRentalCalendar;
    readonly visibleNightCount?: number;
}) {
    return (
        <div className="calendar-strip" aria-label="Nightly availability">
            {calendar.data.slice(0, visibleNightCount).map((calendarNight) => {
                const calendarNightEntity = {
                    ...calendarNight,
                    type: 'vacationRentalCalendarNight',
                };
                return (
                    <div
                        className={
                            calendarNight.available
                                ? 'calendar-night'
                                : 'calendar-night calendar-night-unavailable'
                        }
                        key={calendarNight.date}
                    >
                        <Kismet.Field
                            as="time"
                            entity={calendarNightEntity}
                            field="date"
                            implementation="fixtures-starter/nightly-calendar"
                        />
                        <Kismet.Field
                            as="strong"
                            entity={calendarNightEntity}
                            field="nightlyRate.amountMinor"
                            implementation="fixtures-starter/nightly-calendar"
                            render={(amountMinor) =>
                                amountMinor ? `$${Math.round(Number(amountMinor) / 100)}` : '—'
                            }
                        />
                        <Kismet.Field
                            as="small"
                            entity={calendarNightEntity}
                            field="available"
                            implementation="fixtures-starter/nightly-calendar"
                            render={(isAvailable) => (isAvailable ? 'Open' : 'Unavailable')}
                        />
                    </div>
                );
            })}
        </div>
    );
}
