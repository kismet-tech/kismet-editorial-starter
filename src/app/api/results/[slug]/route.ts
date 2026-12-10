/** Public, normalized discovery data for the Fixtures quick view. Keys stay server-side. */
import { requestedCalendarWindow } from '@/lib/kismet/public-catalog-reads';
import { NextResponse } from 'next/server';
import { parseStayQuery } from '@kismet-tech/sdk';
import { getPublishedVacationRental, getVacationRentalCalendar } from '@/lib/kismet/data';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const query = new URL(request.url).searchParams;
    const stay = parseStayQuery(query);
    let window;
    try {
        window = requestedCalendarWindow(query, stay.checkIn);
    } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        return NextResponse.json({ error: 'invalid_calendar_start' }, { status: 400 });
    }
    const [product, calendar] = await Promise.all([
        getPublishedVacationRental(slug),
        getVacationRentalCalendar(slug, window?.start ?? stay.checkIn, window?.end),
    ]);
    if (!product || !calendar)
        return NextResponse.json({ error: 'property_data_unavailable' }, { status: 404 });
    return NextResponse.json({ product, calendar, ...(window && { window }) });
}
