/**
 * Phase 3B GROUP_INDEX route: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 * Canonical property-group directory.
 * Reference: Kismet-SDK/thoughts/ledgers/LEDGER-kismet-recipe-conformance.md.
 */
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { loadGroupIndexPageDefinition } from '@/lib/kismet/page-definitions';
import { VacationRentalGroupIndex } from '@kismet-tech/fixtures';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { getManager, listBookableProductGroups } from '@/lib/kismet/data';

const groupIndexRoute = kismetPageRoutes.defineStaticPageRoute(loadGroupIndexPageDefinition);

export const generateMetadata = groupIndexRoute.generateMetadata;

async function GroupIndexBody() {
    const [bookableProductGroups, manager] = await Promise.all([
        listBookableProductGroups(),
        getManager(),
    ]);
    return (
        <main id="main-content" className="results-page">
            <header className="results-page-header">
                <p className="eyebrow">{manager.name}</p>
                <h1>Choose the coast by feeling.</h1>
                <p className="lede">
                    Explore each published collection and its complete Elements experience.
                </p>
            </header>
            <RecipeExample recipeId="group-index" subjects={bookableProductGroups}>
                <VacationRentalGroupIndex
                    groups={bookableProductGroups}
                    collectionSlug={manager.slug}
                    collectionName={manager.name}
                />
            </RecipeExample>
        </main>
    );
}

export default groupIndexRoute.renderPage(GroupIndexBody);
