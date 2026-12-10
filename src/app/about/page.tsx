/** Phase 3B typed ABOUT route: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { loadAboutFixtureSummary, loadAboutPageDefinition } from '@/lib/kismet/page-definitions';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { dataMode, getManager } from '@/lib/kismet/data';
import { starterContent } from '@/lib/starter-content';

const aboutRoute = kismetPageRoutes.defineStaticPageRoute(loadAboutPageDefinition);

export const generateMetadata = aboutRoute.generateMetadata;

async function AboutBody() {
    const [manager, fixtureSummary] = await Promise.all([getManager(), loadAboutFixtureSummary()]);
    const { fixtureManifest, fixtureCoverage, fixtureOperationIds } = fixtureSummary;
    const content = starterContent.about;
    return (
        <main id="main-content" className="section shell">
            <h1>{content.headline}</h1>
            <p>{manager.description ?? content.introduction}</p>
            <h2>{content.storyHeading}</h2>
            {content.story.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
            ))}
            <h2>How the site gets its data</h2>
            <RecipeExample recipeId="fixture-planning">
                <p>
                    {fixtureManifest?.title ?? 'Schema-faithful local preview'}:{' '}
                    {fixtureManifest?.status ?? 'local demonstration'}. Coverage: {fixtureCoverage}.
                    Operations: {fixtureOperationIds.join(', ') || 'none'}. This planning fixture is
                    not live inventory.
                </p>
            </RecipeExample>
            <RecipeExample recipeId="fixture-live-promotion">
                <p>
                    {dataMode === 'live'
                        ? `${manager.name} is loaded through the configured Kismet Developer API.`
                        : 'Fixture mode is safe for local evaluation; live promotion requires complete authorized configuration.'}
                </p>
            </RecipeExample>
        </main>
    );
}

export default aboutRoute.renderPage(AboutBody);
