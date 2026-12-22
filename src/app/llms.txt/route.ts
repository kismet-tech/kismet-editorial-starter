import { addFateHint } from "@/lib/site-fate";
/** Phase 3B agent surface: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { Kismet } from '@kismet-tech/sdk/react';
import { getManager, listArticles, listBookableProductGroups, listVacationRentals } from '@/lib/kismet/data';
import { agentEntry } from '@/lib/agent-site';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';

export async function GET(request: Request) {
    const siteOrigin = canonicalSiteOrigin();
    const [manager, vacationRentals, articles, groups] = await Promise.all([
        getManager(),
        listVacationRentals(),
        listArticles(),
        listBookableProductGroups(),
    ]);
    // Page links are site-relative: they resolve against whichever origin serves
    // the file (canonical host in production, the serving loop in development),
    // so no agent-facing index line can name a placeholder host
    // (site/placeholder-host). Every declared page also advertises its
    // `<route>.md` Markdown twin (site/markdown-twin); `/` twins at `/index.md`.
    const declaredPageRoutes = [
        '/',
        '/properties',
        '/groups',
        '/blog',
        '/about',
        '/contact',
        '/faq',
        ...groups.map(group => `/groups/${encodeURIComponent(group.slug)}`),
        ...vacationRentals.map((rental) => `/properties/${rental.slug}`),
        ...articles.map((article) => `/blog/${article.slug}`),
    ];
    const body = Kismet.llmsTxt({
        siteName: manager.name,
        siteUrl: siteOrigin,
        agentEntry: await agentEntry(),
        summary: 'Kismet-powered vacation rental collection with machine-readable property pages.',
        sections: [
            {
                title: 'Properties',
                entries: vacationRentals.map((rental) => ({
                    name: rental.name,
                    url: `/properties/${rental.slug}`,
                    description: rental.shortSummary ?? 'Vacation rental',
                })),
            },
            {
                title: 'Collections and articles',
                entries: [
                    { name: 'Vacation rental groups', url: '/groups' },
                    ...groups.map(group => ({name: group.name, url: `/groups/${encodeURIComponent(group.slug)}`})),
                    { name: 'Published articles', url: '/blog' },
                    ...articles.map((article) => ({
                        name: article.title,
                        url: `/blog/${article.slug}`,
                        description: article.excerpt ?? 'Published article',
                    })),
                ],
            },
            {
                title: 'About this site',
                entries: [
                    { name: 'About', url: '/about' },
                    { name: 'Contact', url: '/contact' },
                    { name: 'Frequently asked questions', url: '/faq' },
                ],
            },
            {
                title: 'Markdown twins',
                entries: declaredPageRoutes.map((declaredPageRoute) => ({
                    name: `${declaredPageRoute} Markdown`,
                    url: declaredPageRoute === '/' ? '/index.md' : `${declaredPageRoute}.md`,
                    description: 'Machine-readable page twin',
                })),
            },
        ],
    });
    const response = new Response(body, {
        headers: {
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': 'public, max-age=300',
        },
    });
  return addFateHint(request, response, "llms");
}

export const dynamic = "force-dynamic";
