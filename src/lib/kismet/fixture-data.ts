/** Phase 3B fixture projections: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import type { Article, ArticleSummary } from '@kismet-tech/sdk/contracts';
import type { PublishedArticleData } from '@kismet-tech/fixtures';

type FixtureSourceArticle = Article | ArticleSummary;

/** Keeps API article identity and authored media/body intact for the Elements blog composites. */
export function toPublishedArticleData(article: FixtureSourceArticle): PublishedArticleData {
    const detailedArticle = 'body' in article ? article : undefined;
    return {
        resourceType: 'content',
        type: 'article',
        id: article.id,
        slug: article.slug,
        title: article.title,
        ...(article.excerpt ? { excerpt: article.excerpt } : {}),
        ...(article.hero ? { hero: article.hero } : {}),
        ...(article.author ? { author: article.author } : {}),
        categories: article.categories,
        publication: article.publication,
        ...(detailedArticle?.body ? { body: detailedArticle.body } : {}),
        ...(detailedArticle?.relatedArticleIds
            ? { relatedArticleIds: detailedArticle.relatedArticleIds }
            : {}),
        ...(detailedArticle?.featuredVacationRentalIds
            ? { featuredVacationRentalIds: detailedArticle.featuredVacationRentalIds }
            : {}),
    };
}
