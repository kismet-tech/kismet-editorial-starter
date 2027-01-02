/**
 * Machine-readable property twin.
 * Reference: Kismet-SDK/docs/evaluation/autohelix-recipe-loop.md.
 */
import { vacationRentalMarkdown } from '@kismet-tech/sdk/contracts';
import { getPublishedVacationRental } from '@/lib/kismet/data';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const property = await getPublishedVacationRental((await params).slug);
    if (!property) return new Response('Not found\n', { status: 404 });
    const siteUrl = canonicalSiteOrigin();
    const canonicalUrl = `${siteUrl}/properties/${property.slug}`;
    const markdown = vacationRentalMarkdown({
        name: property.name,
        canonicalUrl,
        description: property.description.long ?? property.description.short,
        propertyType: property.propertyType,
        bedrooms: property.capacity.bedrooms,
        bathrooms: property.capacity.bathrooms,
        maxGuests: property.capacity.maxGuests,
        locality: property.location?.locality,
        region: property.location?.region,
        country: property.location?.country,
        imageUrls: property.media.gallery.map((image) => image.url),
    });
    return new Response(markdown + "\n[Rates and availability](" + canonicalUrl + "/rates.md)\n", {
        headers: { 'content-type': 'text/markdown; charset=utf-8' },
    });
}
