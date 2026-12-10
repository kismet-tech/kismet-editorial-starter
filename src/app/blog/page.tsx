/** Phase 3B blog composite: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { loadBlogIndexPageDefinition } from '@/lib/kismet/page-definitions';
import { PublishedArticleIndex } from '@kismet-tech/fixtures';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { getManager, listArticles } from '@/lib/kismet/data';
import { toPublishedArticleData } from '@/lib/kismet/fixture-data';

const blogIndexRoute = kismetPageRoutes.defineStaticPageRoute(loadBlogIndexPageDefinition);

export const generateMetadata = blogIndexRoute.generateMetadata;

async function BlogIndexBody() {
    const [articles, manager] = await Promise.all([listArticles(), getManager()]);
    const publishedArticles = articles.map(toPublishedArticleData);
    return (
        <main id="main-content" className="results-page">
            <header className="results-page-header">
                <p className="eyebrow">{manager.name}</p>
                <h1>Field notes for slower days.</h1>
                <p className="lede">
                    Published stories, practical local knowledge, and places worth leaving room for.
                </p>
            </header>
            <RecipeExample recipeId="blog-index" subjects={articles}>
                <PublishedArticleIndex
                    articles={publishedArticles}
                    collectionSlug={manager.slug}
                    total={publishedArticles.length}
                />
            </RecipeExample>
        </main>
    );
}

export default blogIndexRoute.renderPage(BlogIndexBody);
