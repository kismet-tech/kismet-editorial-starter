/**
 * Reusable canonical article card for Blog surfaces.
 * Reference: Kismet-SDK/thoughts/ledgers/LEDGER-kismet-recipe-conformance.md.
 */
import type { ArticleSummary } from '@kismet-tech/sdk';
import { Kismet } from '@kismet-tech/sdk/react';
import Link from '@/components/site-link';
import { resolveEntityHref, type WlLinkContext } from '@kismet-tech/sdk/links';
import { RecipeContract } from '@/components/recipes/recipe-example';

// KIS-18819: the story link comes from the site's declared routes.
export function BlogCard({
    article,
    links,
}: {
    readonly article: ArticleSummary;
    readonly links: WlLinkContext;
}) {
    const articleHref =
        resolveEntityHref({ entity: { type: 'article', slug: article.slug } }, { links }) ??
        '/blog';
    return (
        <RecipeContract
            as="article"
            className="blog-card"
            contract="blog-card"
            implementation="fixtures-starter/blog-card"
            subject={article}
        >
            <p className="eyebrow">{article.categories.join(' · ') || 'Journal'}</p>
            <h2>
                <Kismet.Field
                    entity={article}
                    field="title"
                    implementation="fixtures-starter/blog-card"
                    render={(articleTitle) => (
                        <Link href={articleHref}>{String(articleTitle)}</Link>
                    )}
                />
            </h2>
            <Kismet.Field
                as="p"
                entity={article}
                field="excerpt"
                implementation="fixtures-starter/blog-card"
            />
            <div className="card-footer">
                <time dateTime={article.publication.publishedAt}>
                    {new Date(article.publication.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                    })}
                </time>
                <Kismet.Field
                    entity={article}
                    field="slug"
                    implementation="fixtures-starter/blog-card"
                    render={() => (
                        <Link className="text-link" href={articleHref}>
                            Read story
                        </Link>
                    )}
                />
            </div>
        </RecipeContract>
    );
}
