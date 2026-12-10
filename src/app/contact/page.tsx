/** Phase 3B CONTACT page type: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { loadContactPageDefinition } from '@/lib/kismet/page-definitions';
import { getManager } from '@/lib/kismet/data';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { SampleEnquiry } from '@/components/sample-enquiry';
import { kismetDataConfig } from '@/lib/kismet/config';

const contactRoute = kismetPageRoutes.defineStaticPageRoute(loadContactPageDefinition);

export const generateMetadata = contactRoute.generateMetadata;

async function ContactBody() {
    const manager = await getManager();
    const contactBody = `For questions about a stay with ${manager.name}, use the contact details provided with the published property policies or your booking correspondence.`;
    return (
        <main id="main-content" className="section shell">
            <h1>Contact {manager.name}</h1>
            <p>{contactBody}</p>
            {kismetDataConfig.mode === 'test' && (
                <RecipeExample recipeId="form-submission">
                    <SampleEnquiry />
                </RecipeExample>
            )}
        </main>
    );
}

export default contactRoute.renderPage(ContactBody);
