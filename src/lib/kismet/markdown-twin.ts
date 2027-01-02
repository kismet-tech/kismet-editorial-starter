/**
 * Markdown twins: every declared page serves its twin at <canonical>.md
 * (site/markdown-twin) — the same definePage data the HTML route renders,
 * composed to Markdown by the SDK's markdownForPage. The twin map mirrors the
 * routes the sitemap and llms.txt declare.
 */
import 'server-only';
import { definePage, KismetPageType, markdownForPage } from '@kismet-tech/sdk';
import {
    getArticle,
    getBookableProductGroup,
    getManager,
    getPublishedVacationRental,
    listArticles,
    listBookableProductGroups,
    listGroupMembers,
    listVacationRentals,
} from '@/lib/kismet/data';
import { starterContent } from '@/lib/starter-content';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';

/** Normalizes `.md` request paths (`/index.md`, `/about.md`, `/properties/x.md`) to the page route. */
function markdownPageRoute(requestedPathname: string): string {
    const twinSuffixMatch = /(.+?)\.md$/.exec(requestedPathname);
    const routeWithoutTwinSuffix = twinSuffixMatch ? (twinSuffixMatch[1] ?? '') : requestedPathname;
    const normalizedRoute = routeWithoutTwinSuffix.replace(/\/+$/, '');
    return normalizedRoute === '' || normalizedRoute === '/index' ? '/' : normalizedRoute;
}

async function markdownTwinForKnownRoute(pageRoute: string): Promise<string | null> {
    const siteOrigin = canonicalSiteOrigin();
    const canonicalUrl = `${siteOrigin}${pageRoute}`;
    const pathSegments = pageRoute.split('/').filter(Boolean);

    if (pageRoute === '/') {
        const manager = await getManager();
        const featuredRentals = (await listVacationRentals()).slice(0, 6);
        return markdownForPage(
            definePage({
                type: KismetPageType.HOMEPAGE,
                canonicalUrl,
                title: `${manager.name} vacation rentals`,
                ...(manager.description ? { description: manager.description } : {}),
                data: { featuredRentals },
            })
        );
    }
    if (pageRoute === '/properties') {
        const manager = await getManager();
        return markdownForPage(
            definePage({
                type: KismetPageType.COLLECTION,
                canonicalUrl,
                title: 'Properties',
                description: `Published vacation rentals from ${manager.name}.`,
                data: { rentals: await listVacationRentals() },
            })
        );
    }
    if (pageRoute === '/groups') {
        return markdownForPage(
            definePage({
                type: KismetPageType.GROUP_INDEX,
                canonicalUrl,
                title: 'Coastal collections',
                data: { groups: await listBookableProductGroups() },
            })
        );
    }
    if (pageRoute === '/blog') {
        const articles = await listArticles();
        return markdownForPage(
            definePage({
                type: KismetPageType.BLOG_INDEX,
                canonicalUrl,
                title: 'Coast journal',
                data: {
                    posts: articles.map(({ slug, title, excerpt }) => ({
                        slug,
                        title,
                        ...(excerpt ? { summary: excerpt } : {}),
                    })),
                },
            })
        );
    }
    if (pageRoute === '/about') {
        const manager = await getManager();
        const content = starterContent.about;
        return markdownForPage(
            definePage({
                type: KismetPageType.ABOUT,
                canonicalUrl,
                title: content.headline,
                ...(manager.description ? { description: manager.description } : {}),
                data: {
                    body: [
                        content.headline,
                        manager.description ?? content.introduction,
                        ...content.story,
                    ].join('\n\n'),
                },
            })
        );
    }
    if (pageRoute === '/property-management') {
        const content = starterContent.propertyManagement;
        return markdownForPage(
            definePage({
                type: KismetPageType.OWNER_LANDING,
                canonicalUrl,
                title: content.headline,
                ...(content.introduction ? { description: content.introduction } : {}),
                data: {
                    body: [
                        content.headline,
                        content.introduction,
                        ...content.pillars.map(
                            ({ title, description }) => `${title}: ${description}`
                        ),
                    ].join('\n\n'),
                },
            })
        );
    }
    if (pageRoute === '/contact') {
        const manager = await getManager();
        const contactBody = `For questions about a stay with ${manager.name}, use the contact details provided with the published property policies or your booking correspondence.`;
        return markdownForPage(
            definePage({
                type: KismetPageType.CONTACT,
                canonicalUrl,
                title: `Contact ${manager.name}`,
                description: contactBody,
                data: { body: contactBody },
            })
        );
    }
    if (pageRoute === '/faq') {
        const groups = await listBookableProductGroups();
        return markdownForPage(
            definePage({
                type: KismetPageType.FAQ,
                canonicalUrl,
                title: 'Frequently asked questions',
                data: {
                    questions: groups.flatMap((group) =>
                        (group.content?.faqs ?? []).map((faq) => ({
                            question: faq.question,
                            answer: faq.answerHtml
                                .replace(/<[^>]*>/g, ' ')
                                .replace(/\s+/g, ' ')
                                .trim(),
                        }))
                    ),
                },
            })
        );
    }
    if (pageRoute === '/account') {
        return markdownForPage(
            definePage({
                type: KismetPageType.CUSTOM,
                canonicalUrl,
                title: 'Guest account',
                data: { body: 'Signed-in guests can view saved stays and account details.' },
            })
        );
    }
    if (pathSegments[0] === 'properties' && pathSegments.length === 2) {
        const property = await getPublishedVacationRental(pathSegments[1] ?? '');
        if (!property) return null;
        return markdownForPage(
            definePage({
                type: KismetPageType.PROPERTY,
                canonicalUrl,
                title: property.name,
                ...(property.shortSummary ? { description: property.shortSummary } : {}),
                data: property,
            })
        ) + "\n[Rates and availability](" + canonicalUrl + "/rates.md)\n";
    }
    if (pathSegments[0] === 'groups' && pathSegments.length === 2) {
        const group = await getBookableProductGroup(pathSegments[1] ?? '');
        if (!group) return null;
        const groupRentals = await listGroupMembers({ group: group.slug });
        return markdownForPage(
            definePage({
                type: KismetPageType.PROPERTY_GROUP,
                canonicalUrl,
                title: group.name,
                ...(group.description ? { description: group.description } : {}),
                data: { group, rentals: groupRentals },
            })
        );
    }
    if (pathSegments[0] === 'blog' && pathSegments.length === 2) {
        const article = await getArticle(pathSegments[1] ?? '');
        if (!article) return null;
        const articleBody = article.body
            .map((articleBodyBlock) =>
                articleBodyBlock.type === 'prose'
                    ? articleBodyBlock.html
                    : articleBodyBlock.type === 'pullquote'
                      ? articleBodyBlock.text
                      : ''
            )
            .filter(Boolean)
            .join('\n\n');
        return markdownForPage(
            definePage({
                type: KismetPageType.BLOG_POST,
                canonicalUrl,
                title: article.title,
                ...(article.excerpt ? { description: article.excerpt } : {}),
                data: { body: articleBody },
            })
        );
    }
    return null;
}

/** The Markdown twin body for a `.md` request path, or null when the route declares no twin. */
export async function markdownTwinForRequestPath(
    requestedPathname: string
): Promise<string | null> {
    try {
        return await markdownTwinForKnownRoute(markdownPageRoute(requestedPathname));
    } catch {
        return null;
    }
}
