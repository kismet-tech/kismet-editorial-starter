/** Phase 3B rate-calendar adapter: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { requestedCalendarWindow } from '@/lib/kismet/public-catalog-reads';
import { NextResponse } from 'next/server';
import { getPublishedVacationRental, getVacationRentalCalendar } from '@/lib/kismet/data';

type RateCalendarRouteProps = {
    readonly params: Promise<{ slug: string }>;
};

function majorCurrencyAmount(amountMinor: number, currencyCode: string) {
    const fractionDigits =
        new Intl.NumberFormat('en', { style: 'currency', currency: currencyCode }).resolvedOptions()
            .maximumFractionDigits ?? 2;
    return amountMinor / 10 ** fractionDigits;
}

export async function GET(request: Request, { params }: RateCalendarRouteProps) {
    const { slug } = await params;
    const query = new URL(request.url).searchParams;
    let window;
    try {
        window = requestedCalendarWindow(query);
    } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        return NextResponse.json({ error: 'invalid_calendar_start' }, { status: 400 });
    }
    const today = new Date().toISOString().slice(0, 10);
    const requestedStart = query.get('start') ?? today;
    const start = /^\d{4}-\d{2}-\d{2}$/.test(requestedStart) ? requestedStart : today;
    const [vacationRental, calendar] = await Promise.all([
        getPublishedVacationRental(slug),
        getVacationRentalCalendar(slug, window?.start ?? start, window?.end),
    ]);
    if (!vacationRental || !calendar) {
        return NextResponse.json(
            { success: false, message: 'rate_calendar_unavailable' },
            { status: 404 }
        );
    }

    const ratesByCurrency = new Map<string, number[]>();
    const nightsByMonth = new Map<
        string,
        { year: number; month: number; days: Array<Record<string, unknown>> }
    >();
    let availableNightCount = 0;
    for (const calendarNight of calendar.data) {
        if (calendarNight.available) availableNightCount += 1;
        if (calendarNight.nightlyRate) {
            const ratesForCurrency = ratesByCurrency.get(calendarNight.nightlyRate.currency) ?? [];
            ratesForCurrency.push(
                majorCurrencyAmount(
                    calendarNight.nightlyRate.amountMinor,
                    calendarNight.nightlyRate.currency
                )
            );
            ratesByCurrency.set(calendarNight.nightlyRate.currency, ratesForCurrency);
        }
        const [year, month, day] = calendarNight.date.split('-').map(Number);
        const monthKey = `${year}-${month}`;
        const monthNights = nightsByMonth.get(monthKey) ?? { year, month: month - 1, days: [] };
        monthNights.days.push({
            day,
            rate: calendarNight.nightlyRate
                ? majorCurrencyAmount(
                      calendarNight.nightlyRate.amountMinor,
                      calendarNight.nightlyRate.currency
                  )
                : null,
            available: calendarNight.available,
            checkInAllowed: calendarNight.checkInAllowed,
            checkOutAllowed: calendarNight.checkOutAllowed,
            minStay: calendarNight.minStay,
        });
        nightsByMonth.set(monthKey, monthNights);
    }
    const [currency, ratesForCurrency] = [...ratesByCurrency.entries()][0] ?? ['USD', []];
    const summary = {
        minRate: ratesForCurrency.length ? Math.min(...ratesForCurrency) : 0,
        maxRate: ratesForCurrency.length ? Math.max(...ratesForCurrency) : 0,
        currency,
        cleaningFee: null,
        petFee: null,
        taxRate: null,
        minStay: null,
        availabilityPct: calendar.data.length
            ? Math.round((availableNightCount / calendar.data.length) * 100)
            : 0,
        taxRulesJson: null,
        additionalFeesJson: null,
    };

    return NextResponse.json({
        success: true,
        data: {
            property: {
                id: vacationRental.id,
                slug: vacationRental.slug,
                name: vacationRental.name,
            },
            summary,
            months: [...nightsByMonth.values()].sort(
                (left, right) => left.year * 12 + left.month - right.year * 12 - right.month
            ),
            fetchedAt: calendar.meta.lastSyncedAt,
        },
    });
}
