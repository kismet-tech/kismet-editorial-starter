// Reference: Kismet-SDK/docs/evaluation/decisions.md (D27).
import type { ArticleSummary, VacationRentalDetail, VacationRentalSummary } from '@kismet-tech/sdk';
import { VacationRentalCard } from '@kismet-tech/fixtures';
import { Kismet } from '@kismet-tech/sdk/react';
import Link from '@/components/site-link';
import { RecipeExample } from './recipes/recipe-example';

export function PropertyCard({
    property,
}: {
    property: VacationRentalDetail | VacationRentalSummary;
}) {
    // Linear KIS-17123 (round 4): the certified fixture (@kismet-tech/fixtures
    // VacationRentalCard, implements property-card@1) carries the guest-visible
    // name, lead image with alt text, and canonical property link itself, so the
    // card declares the contract and renders the fixture — no hidden
    // aria-hidden Kismet.Field spans (that pattern is conformance fraud).
    return (
        <RecipeExample recipeId="property-card" className="property-card-recipe" subject={property}>
            <VacationRentalCard
                product={{ ...property, resourceType: 'bookable_product', type: 'vacation_rental' }}
            />
        </RecipeExample>
    );
}

export function GuideCard({ article, index }: { article: ArticleSummary; index: number }) {
    return (
        <Kismet.Contract
            as="article"
            className="guide-card"
            contract="article-index"
            implementation="fixtures-starter/guide-library"
            subject={article}
        >
            <span className="guide-index">0{index + 1}</span>
            <p className="eyebrow">{article.categories[0] ?? 'Coast journal'}</p>
            <h3>
                <Kismet.Field
                    entity={article}
                    field="title"
                    implementation="fixtures-starter/guide-library"
                    render={(articleTitle) => (
                        <Link href={`/blog/${article.slug}`}>{String(articleTitle)}</Link>
                    )}
                />
            </h3>
            <Kismet.Field
                as="p"
                entity={article}
                field="excerpt"
                implementation="fixtures-starter/guide-library"
            />
            <Link className="text-link" href={`/blog/${article.slug}`}>
                Read story
            </Link>
        </Kismet.Contract>
    );
}
