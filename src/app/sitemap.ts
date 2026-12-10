import type { MetadataRoute } from 'next';
import { listArticles, listBookableProductGroups, listVacationRentals } from '@/lib/kismet/data';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = canonicalSiteOrigin();
    const [vacationRentals, articles, bookableProductGroups] = await Promise.all([
        listVacationRentals(),
        listArticles(),
        listBookableProductGroups(),
    ]);
    return [
        { url: baseUrl, priority: 1 },
        { url: `${baseUrl}/properties`, priority: 0.9 },
        { url: `${baseUrl}/blog`, priority: 0.7 },
        { url: `${baseUrl}/groups`, priority: 0.8 },
        { url: `${baseUrl}/about`, priority: 0.5 },
        { url: `${baseUrl}/account`, priority: 0.5 },
        { url: `${baseUrl}/property-management`, priority: 0.5 },
        ...vacationRentals.map(({ slug, publication }) => ({
            url: `${baseUrl}/properties/${slug}`,
            lastModified: publication.updatedAt,
            priority: 0.8,
        })),
        ...articles.map(({ slug, publication }) => ({
            url: `${baseUrl}/blog/${slug}`,
            lastModified: publication.updatedAt,
            priority: 0.6,
        })),
        ...bookableProductGroups.map(({ slug, publication }) => ({
            url: `${baseUrl}/groups/${slug}`,
            lastModified: publication.updatedAt,
            priority: 0.7,
        })),
    ];
}
