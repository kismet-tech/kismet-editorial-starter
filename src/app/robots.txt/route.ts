import { addFateHint } from "@/lib/site-fate";
// SDK PR #151: aiRobots is environment-aware and lives on /server, not the
// /react entry — a server-only route must never pull in the client Provider's
// React tree. resolveKismetEnvironment ships from the root entry (KIS-18847).
import { resolveKismetEnvironment } from '@kismet-tech/sdk';
import { aiRobots } from '@kismet-tech/sdk/server';
import { connectorBriefUrl } from '@/lib/kismet/connector-brief';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';

export async function GET(request: Request) {
    /** Phase 3B agent surface: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
    const siteUrl = canonicalSiteOrigin();
    // The host decides (KISMET_ENVIRONMENT, then VERCEL_ENV, ... then NODE_ENV): KIS-18847/KIS-18849.
    const environment = resolveKismetEnvironment();
    const robotsText = aiRobots({
        environment,
        sitemapUrl: `${siteUrl}/sitemap.xml`,
        connectorBriefUrl: connectorBriefUrl(siteUrl),
    });
    const rules = new Map<string, { allow: string[]; disallow: string[] }>();
    let sitemap: string | undefined;
    for (const line of robotsText.split('\n')) {
        // Split on the first colon only: robots.txt values are URLs, and a limit-2
        // split truncated `Sitemap: http://…` to `http`.
        const separatorIndex = line.indexOf(':');
        if (separatorIndex === -1) continue;
        const name = line.slice(0, separatorIndex).trim().toLowerCase();
        const value = line.slice(separatorIndex + 1).trim();
        if (name === 'sitemap' && value) sitemap = value;
        if (name === 'user-agent' && value) rules.set(value, { allow: [], disallow: [] });
        const currentAgent = [...rules.keys()].at(-1);
        if (!currentAgent) continue;
        if (name === 'allow' && value) rules.get(currentAgent)?.allow.push(value);
        // The blanket disallow (every non-production environment) must survive the
        // MetadataRoute.Robots conversion, not be dropped like an unknown line.
        if (name === 'disallow' && value) rules.get(currentAgent)?.disallow.push(value);
    }
    // Preserve the prior Next metadata serializer's directives. It drops comments,
    // so emit the text response here before appending the opt-in manifest marker.
    let text = '';
    for (const [userAgent, { allow, disallow }] of rules) {
        text += 'User-Agent: ' + userAgent + '\n';
        for (const item of allow) text += 'Allow: ' + item + '\n';
        for (const item of disallow) text += 'Disallow: ' + item + '\n';
        text += '\n';
    }
    if (sitemap) text += 'Sitemap: ' + sitemap + '\n';
    const response = new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    return addFateHint(request, response, 'robots');
}

export const dynamic = "force-dynamic";
