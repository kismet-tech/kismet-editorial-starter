/** Phase 3B FAQ page type: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { loadFaqPageDefinition } from '@/lib/kismet/page-definitions';
import { listBookableProductGroups } from '@/lib/kismet/data';

const faqRoute = kismetPageRoutes.defineStaticPageRoute(loadFaqPageDefinition);

export const generateMetadata = faqRoute.generateMetadata;

async function FrequentlyAskedQuestionsBody() {
    const groups = await listBookableProductGroups();
    const questions = groups.flatMap((group) =>
        (group.content?.faqs ?? []).map((faq) => ({
            question: faq.question,
            answer: faq.answerHtml
                .replace(/<[^>]*>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim(),
        }))
    );
    return (
        <main id="main-content" className="section shell">
            <h1>Frequently asked questions</h1>
            {questions.map((question) => (
                <details key={question.question}>
                    <summary>{question.question}</summary>
                    <p>{question.answer}</p>
                </details>
            ))}
        </main>
    );
}

export default faqRoute.renderPage(FrequentlyAskedQuestionsBody);
