/** Phase 3B Elements quick-view adapter: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { NextResponse } from 'next/server';
import { getPublishedVacationRental } from '@/lib/kismet/data';

type QuickViewRouteProps = {
    readonly params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, { params }: QuickViewRouteProps) {
    const { slug } = await params;
    const vacationRental = await getPublishedVacationRental(slug);
    if (!vacationRental) {
        return NextResponse.json({ error: 'vacation_rental_not_found' }, { status: 404 });
    }

    return NextResponse.json({
        description: vacationRental.description.long,
        spaces: vacationRental.spaces,
        gallery: vacationRental.media.gallery,
        highlights: vacationRental.amenityHighlights.map((amenity) => ({ label: amenity })),
    });
}
