/** Phase 3B Elements API adapter: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { NextResponse } from 'next/server';
import { getManager, listVacationRentals } from '@/lib/kismet/data';

type CollectionInfrastructureRouteProps = {
    readonly params: Promise<{ collection: string }>;
};

export async function GET(_request: Request, { params }: CollectionInfrastructureRouteProps) {
    const [{ collection }, manager, vacationRentals] = await Promise.all([
        params,
        getManager(),
        listVacationRentals(),
    ]);
    if (collection !== manager.slug) {
        return NextResponse.json({ error: 'collection_not_found' }, { status: 404 });
    }

    return NextResponse.json({
        properties: vacationRentals.map((vacationRental) => ({
            id: vacationRental.id,
            slug: vacationRental.slug,
            name: vacationRental.name,
            displayName: vacationRental.name,
            propertyType: vacationRental.propertyType,
            bedrooms: vacationRental.capacity.bedrooms,
            bathrooms: vacationRental.capacity.bathrooms,
            maxGuests: vacationRental.capacity.maxGuests,
            anchorPrice: vacationRental.pricing?.nightlyFrom?.amountMinor,
            anchorCurrency: vacationRental.pricing?.nightlyFrom?.currency,
            heroImageUrl: vacationRental.media.hero?.url,
            tagline: vacationRental.tagline,
            shortSummary: vacationRental.shortSummary,
            address: {
                locality: vacationRental.location?.locality,
                region: vacationRental.location?.region,
            },
            geo: vacationRental.location?.geo,
            topAmenities: vacationRental.amenityHighlights,
            petsAllowed: null,
            servingUrl: `/properties/${vacationRental.slug}`,
            avgRating: vacationRental.reviewSummary?.rating,
            reviewCount: vacationRental.reviewSummary?.count,
        })),
    });
}
