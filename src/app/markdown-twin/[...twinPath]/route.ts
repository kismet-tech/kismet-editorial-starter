/**
 * Serves the Markdown twin for any declared page route (site/markdown-twin).
 * The next.config rewrites map `<canonical>.md` URLs here, carrying the page
 * route as this route's path segments; the handler returns the twin body as
 * text/markdown.
 */
import { markdownTwinForRequestPath } from '@/lib/kismet/markdown-twin';

type MarkdownTwinRouteContext = {
    readonly params: Promise<{ readonly twinPath?: readonly string[] }>;
};

export async function GET(_request: Request, { params }: MarkdownTwinRouteContext) {
    const twinPathSegments = (await params).twinPath ?? [];
    const requestedPathname = `/${twinPathSegments.join('/')}`;
    const markdownTwin = await markdownTwinForRequestPath(requestedPathname);
    if (markdownTwin === null) return new Response('Not found\n', { status: 404 });
    return new Response(markdownTwin, {
        headers: { 'content-type': 'text/markdown; charset=utf-8' },
    });
}
