/** Phase 3B typed OWNER_LANDING route: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { loadOwnerLandingPageDefinition } from '@/lib/kismet/page-definitions';
import { starterContent } from '@/lib/starter-content';

const ownerLandingRoute = kismetPageRoutes.defineStaticPageRoute(loadOwnerLandingPageDefinition);

export const generateMetadata = ownerLandingRoute.generateMetadata;

async function PropertyManagementBody() {
    const content = starterContent.propertyManagement;
    return (
        <main id="main-content" className="section shell">
            <h1>{content.headline}</h1>
            <p>{content.introduction}</p>
            <h2>Management services</h2>
            <ul>
                {content.services.map((service) => (
                    <li key={service}>{service}</li>
                ))}
            </ul>
            <h2>How it works</h2>
            <ol>
                {content.process.map((step) => (
                    <li key={step.title}>
                        <strong>{step.title}</strong>: {step.description}
                    </li>
                ))}
            </ol>
            <h2>Frequently asked questions</h2>
            <dl>
                {content.faqs.map(({ question, answer }) => (
                    <div key={question}>
                        <dt>{question}</dt>
                        <dd>{answer}</dd>
                    </div>
                ))}
            </dl>
            <p>
                Contact submissions are not enabled until an approved owner-inquiry endpoint is
                configured.
            </p>
        </main>
    );
}

export default ownerLandingRoute.renderPage(PropertyManagementBody);
