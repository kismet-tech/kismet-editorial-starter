/**
 * The booking rail's calendar (KIS-18814, kismet-elements #944 `loadCalendar`): the SDK
 * calendar for one home, read server-side so keys never reach the browser and test mode
 * never calls kismet.travel. Same shape as `/api/results/[slug]`'s `.calendar`.
 */
import { requestedCalendarWindow } from '@/lib/kismet/public-catalog-reads';
import { NextResponse } from 'next/server';
import { getVacationRentalCalendar } from '@/lib/kismet/data';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const query = new URL(request.url).searchParams;
    let window;
    try {
        window = requestedCalendarWindow(query);
    } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        return NextResponse.json({ error: 'invalid_calendar_start' }, { status: 400 });
    }
    const calendar = await getVacationRentalCalendar(slug, window?.start, window?.end);
    if (!calendar) return NextResponse.json({ error: 'calendar_unavailable' }, { status: 404 });
    return NextResponse.json(calendar);
}
