'use client';
import { StayDatesCalendar } from '@kismet-tech/fixtures';
import type { ComponentProps } from 'react';
import { useCalendarMonths } from './use-calendar-months';
import styles from './stay-picker.module.css';

type RateCalendarProps = Omit<
    ComponentProps<typeof StayDatesCalendar>,
    'monthCount' | 'calendar'
> & {
    calendar: NonNullable<ComponentProps<typeof StayDatesCalendar>['calendar']>;
};

export function RateCalendar(props: RateCalendarProps) {
    const { container, months } = useCalendarMonths();
    return (
        <div className={styles.picker} ref={container} data-months={months}>
            <StayDatesCalendar {...props} monthCount={months} />
        </div>
    );
}
