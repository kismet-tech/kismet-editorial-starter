/** Phase 3B BlogDetail composition: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 *
 * KIS-21298: the route renders <Kismet.Page> with its BLOG_POST definition —
 * including the featured-rental graph extension through Kismet.Page's jsonLd
 * prop — and generateMetadata returns the definition-built set via
 * toNextMetadata.
 */
import { notFound } from 'next/navigation';
import { definePage, KismetPageType } from '@kismet-tech/sdk';
import { toNextMetadata } from '@kismet-tech/sdk/next';
import { buildVacationRentalSchemaOrgNode } from '@kismet-tech/sdk/contracts';
import { parseVacationRental } from '@kismet-tech/sdk/entities';
import { GraphLinks } from '@kismet-tech/sdk/schema';
import {
    Kismet,
    type KismetPageJsonLdOverride,
    type KismetPagePropsFor,
} from '@kismet-tech/sdk/react';
import { ProvenanceBlogDetail } from '@/components/fixtures/provenance-elements';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { siteDefinition } from '@/lib/kismet/routes';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
import {
    getArticle,
    getManager,
    getPublishedVacationRental,
    listArticleSlugs,
    listArticles,
    listVacationRentals,
} from '@/lib/kismet/data';
import { toPublishedArticleData } from '@/lib/kismet/fixture-data';
import { resolveEntityHref } from '@kismet-tech/sdk/links';
import { getSiteLinkContext } from '@/lib/kismet/links';

type BlogDetailPageProps = { readonly params: Promise<{ slug: string }> };

export async function generateStaticParams() {
    return (await listArticleSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: BlogDetailPageProps) {
    const article = await getArticle((await params).slug);
    if (!article) return {};
    const blogPageDefinition = await loadBlogPageDefinition(article);
    return toNextMetadata(blogPageDefinition, siteDefinition);
}

/** The BLOG_POST definition: one read drives the share card and the graph. */
async function loadBlogPageDefinition(
    article: NonNullable<Awaited<ReturnType<typeof getArticle>>>
) {
    const canonicalArticleBody = article.body
        .map((articleBodyBlock) =>
            articleBodyBlock.type === 'prose'
                ? articleBodyBlock.html
                : articleBodyBlock.type === 'pullquote'
                  ? articleBodyBlock.text
                  : ''
        )
        .filter(Boolean)
        .join('\n\n');
    return definePage({
        type: KismetPageType.BLOG_POST,
        canonicalUrl: `${canonicalSiteOrigin()}/blog/${article.slug}`,
        title: article.title,
        ...(article.excerpt ? { description: article.excerpt } : {}),
        data: { body: canonicalArticleBody },
    });
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
    const article = await getArticle((await params).slug);
    if (!article) notFound();

    const [allArticles, rentalSummaries, manager, siteLinkContext] = await Promise.all([
        listArticles(),
        listVacationRentals(),
        getManager(),
        getSiteLinkContext(),
    ]);
    const siteName = manager.name;
    const collectionSlug = manager.slug;
    const relatedArticleIds =
        article.relatedArticleIds ??
        allArticles
            .filter(({ id }) => id !== article.id)
            .slice(0, 2)
            .map(({ id }) => id);
    const relatedArticles = allArticles
        .filter(({ id }) => id !== article.id && relatedArticleIds.includes(id))
        .map(toPublishedArticleData);
    const featuredVacationRentalIds = new Set(article.featuredVacationRentalIds ?? []);
    const featuredProducts = await Promise.all(
        rentalSummaries
            .filter(({ id }) => featuredVacationRentalIds.has(id))
            .map(({ slug }) => getPublishedVacationRental(slug))
    );
    const availableFeaturedProducts = featuredProducts.filter((product) => product !== undefined);
    const articleSiteOrigin = canonicalSiteOrigin();
    // The rendered related property cards must appear in the page graph
    // (schema-org/contract-parity): the SDK-composed BLOG_POST graph is extended
    // with each featured rental's VacationRental node through the SDK builder.
    const blogGraphExtension: KismetPageJsonLdOverride = {
        extendGeneratedGraph: (pageGraph) => ({
            ...pageGraph,
            '@graph': [
                ...pageGraph['@graph'],
                ...availableFeaturedProducts.flatMap((featuredProduct) => {
                    // A projection failure would surface as a contract-parity finding
                    // (the rendered card loses its graph node) rather than a broken page.
                    const parsedFeaturedProduct = parseVacationRental(featuredProduct);
                    return parsedFeaturedProduct.success
                        ? [
                              buildVacationRentalSchemaOrgNode(parsedFeaturedProduct.data, {
                                  site: { name: siteName, origin: articleSiteOrigin },
                                  pageUrl: `${articleSiteOrigin}/properties/${featuredProduct.slug}`,
                              }),
                          ]
                        : [];
                }),
            ],
        }),
    };
    const blogPageDefinition = await loadBlogPageDefinition(article);
    const pageProps = {
        site: siteDefinition,
        page: blogPageDefinition,
        jsonLd: blogGraphExtension,
    } as KismetPagePropsFor<KismetPageType.BLOG_POST>;

    return (
        <Kismet.Page {...pageProps}>
            <main id="main-content" className="section shell">
                <div className="machine-links">
                    <GraphLinks entity={article} label="Article resources" />
                </div>
                <RecipeExample
                    recipeId="blog-detail"
                    subject={article}
                    subjects={availableFeaturedProducts}
                >
                    <ProvenanceBlogDetail
                        article={toPublishedArticleData(article)}
                        relatedArticles={relatedArticles}
                        featuredProducts={availableFeaturedProducts}
                        collectionSlug={collectionSlug}
                        className="kismet-blog-detail"
                    />
                    {relatedArticles.length ? (
                        <section
                            aria-labelledby="related-stories-heading"
                            className="related-stories"
                        >
                            <h2 id="related-stories-heading">Related stories</h2>
                            <ul>
                                {relatedArticles.map((relatedArticle) => (
                                    <li
                                        key={relatedArticle.id}
                                        data-related-article-id={relatedArticle.id}
                                    >
                                        <a
                                            href={
                                                resolveEntityHref(
                                                    {
                                                        entity: {
                                                            type: 'article',
                                                            slug: relatedArticle.slug,
                                                        },
                                                    },
                                                    { links: siteLinkContext }
                                                ) ?? undefined
                                            }
                                        >
                                            {relatedArticle.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}
                </RecipeExample>
            </main>
        </Kismet.Page>
    );
}
