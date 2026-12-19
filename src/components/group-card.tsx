/**
 * Reusable group directory card.
 * Reference: Kismet-SDK/thoughts/ledgers/LEDGER-kismet-recipe-conformance.md.
 */
import type { BookableProductGroup } from '@kismet-tech/sdk';
import { Kismet } from '@kismet-tech/sdk/react';
import Link from '@/components/site-link';
import { resolveEntityHref, type WlLinkContext } from '@kismet-tech/sdk/links';
import { RecipeContract } from '@/components/recipes/recipe-example';

// KIS-18819: the collection link comes from the site's declared routes.
export function GroupCard({
    group,
    links,
}: {
    readonly group: BookableProductGroup;
    readonly links: WlLinkContext;
}) {
    const groupHref =
        resolveEntityHref(
            { entity: { type: 'bookable_product_group', slug: group.slug } },
            { links }
        ) ?? '/groups';
    return (
        <RecipeContract
            as="article"
            className="group-directory-card"
            contract="group-index"
            implementation="fixtures-starter/group-index"
            subject={group}
        >
            <p className="eyebrow">
                {group.classification.marketingRegion ?? 'Curated collection'}
            </p>
            <h2>
                <Kismet.Field
                    entity={group}
                    field="name"
                    implementation="fixtures-starter/group-index"
                    render={(groupName) => <Link href={groupHref}>{String(groupName)}</Link>}
                />
            </h2>
            <Kismet.Field
                as="p"
                entity={group}
                field="description"
                implementation="fixtures-starter/group-index"
            />
            <div className="card-footer">
                <Kismet.Field
                    entity={group}
                    field="memberCount"
                    implementation="fixtures-starter/group-index"
                    render={(memberCount) => <span>{String(memberCount)} stays</span>}
                />
                <Kismet.Field
                    entity={group}
                    field="slug"
                    implementation="fixtures-starter/group-index"
                    render={() => (
                        <Link className="text-link" href={groupHref}>
                            Explore collection
                        </Link>
                    )}
                />
            </div>
        </RecipeContract>
    );
}
