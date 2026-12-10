/**
 * Human- and machine-readable recipe boundary used by every implementation.
 * Phase 3B recipe/component bridge: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md.
 * Reference: Kismet-SDK/docs/evaluation/decisions.md (D27) and
 * Kismet-SDK/docs/evaluation/autohelix-recipe-loop.md.
 */
import type { ComponentProps, ReactNode } from 'react';
import { Kismet } from '@kismet-tech/sdk/react';
import { getKismetContract, KISMET_DEVELOPER_RECIPES } from '@kismet-tech/sdk/recipes';
import {
    elementComponentNameByRecipeId,
    getRecipeDefinition,
    recipeShowcaseDefinitions,
    type KismetRecipeId,
} from '@/lib/recipes';

type RecipeEntity = NonNullable<Parameters<typeof Kismet.Recipe>[0]['subject']>;

export function RecipeExample({
    recipeId,
    children,
    className,
    subject,
    subjects = [],
    showLabel = true,
}: {
    readonly recipeId: KismetRecipeId;
    readonly children: ReactNode;
    readonly className?: string;
    readonly subject?: Parameters<typeof Kismet.Recipe>[0]['subject'];
    readonly subjects?: readonly RecipeEntity[];
    /** False only where the page owner chose no visible teaching label (e.g. the property page's slim share/book line). */
    readonly showLabel?: boolean;
}) {
    const recipeDefinition = getRecipeDefinition(recipeId);
    const recipeIsInPinnedSdk = KISMET_DEVELOPER_RECIPES.some(({ id }) => id === recipeId);
    const showcaseDefinition = recipeShowcaseDefinitions[recipeId];
    const elementComponentName = elementComponentNameByRecipeId[recipeId];
    const implementationLabel = elementComponentName
        ? { kind: 'element' as const, elementComponentName }
        : { kind: 'recipe' as const, recipeId };
    const subjectIdentity =
        subject && typeof subject === 'object' && 'id' in subject ? String(subject.id) : 'site';
    const subjectSlug =
        subject &&
        typeof subject === 'object' &&
        'slug' in subject &&
        typeof subject.slug === 'string'
            ? subject.slug
            : undefined;
    const RecipeRoot = (rootProps: ComponentProps<'section'>) => (
        <section
            {...rootProps}
            {...(subjectSlug ? { 'data-kismet-entity-slug': subjectSlug } : {})}
        />
    );
    const recipeItemId = `${recipeId}:${subjectIdentity}`;
    // Phase 3B boundary: results need one card contract per exact returned item,
    // even when the installed SDK recipe only lists the shared results toolbar.
    const requiredContractIds =
        recipeId === 'property-results'
            ? [...new Set([...recipeDefinition.requiredContractIds, 'property-card'])]
            : recipeDefinition.requiredContractIds;
    const recipeContent = requiredContractIds.reduceRight<ReactNode>(
        (nestedRecipeContent, requiredContractId) => (
            <RecipeContract
                contract={requiredContractId}
                implementation={showcaseDefinition.implementationId}
                subjects={[...(subject ? [subject] : []), ...subjects]}
                itemId={`${recipeItemId}:${requiredContractId}`}
            >
                {nestedRecipeContent}
            </RecipeContract>
        ),
        <>
            {children}
            {showLabel ? (
                <Kismet.ImplementationLabel
                    {...implementationLabel}
                    dataPropertyNames={showcaseDefinition.dataProperties}
                />
            ) : null}
        </>
    );
    if (!recipeIsInPinnedSdk)
        return (
            <section
                className={className}
                data-kismet-recipe={recipeId}
                data-kismet-item-id={recipeItemId}
                data-kismet-implementation={showcaseDefinition.implementationId}
                data-kismet-entity-id={
                    subject && typeof subject === 'object' && 'id' in subject
                        ? String(subject.id)
                        : undefined
                }
                data-kismet-entity-slug={subjectSlug}
            >
                {recipeContent}
            </section>
        );
    return (
        <Kismet.Recipe
            as={RecipeRoot}
            className={className}
            itemId={recipeItemId}
            recipe={recipeId}
            implementation={showcaseDefinition.implementationId}
            subject={subject}
        >
            {recipeContent}
        </Kismet.Recipe>
    );
}

function canonicalRecipeEntityType(entity: RecipeEntity): string | undefined {
    const sourceEntityType = 'type' in entity ? String(entity.type) : '';
    const recipeEntityTypeByApiType: Record<string, string> = {
        vacation_rental: 'vacationRental',
        vacationRentalReview: 'vacationRentalReview',
        vacation_rental_manager: 'vacationRentalManager',
        vacation_rental_group: 'bookableProductGroup',
        article: 'article',
        configuredCheckout: 'configuredCheckout',
    };
    return recipeEntityTypeByApiType[sourceEntityType];
}

export function RecipeContract({
    contract,
    implementation,
    subject,
    subjects = [],
    itemId,
    children,
    className,
    as = 'div',
}: {
    readonly contract: string;
    readonly implementation: string;
    readonly subject?: RecipeEntity;
    readonly subjects?: readonly RecipeEntity[];
    readonly itemId?: string;
    readonly children: ReactNode;
    readonly className?: string;
    readonly as?: 'article' | 'div' | 'section';
}) {
    // The installed Fixtures card owns property-card and its visible fields.
    // Wrapping it (or rendering a second evidence card) duplicates each result.
    if (contract === 'property-card') return <>{children}</>;
    const contractDefinition = getKismetContract(contract);
    // The certified Fixtures cards declare property-card@1 on their own visible DOM
    // (kismet-elements #916), so no second evidence card is rendered here (KIS-18719).
    if (contract === 'property-card') return <>{children}</>;
    const contractSubjects = subject ? [subject, ...subjects] : subjects;
    const matchingEntityFields = (contractDefinition?.fields ?? []).flatMap((contractField) => {
        if (!contractField.required) return [];
        const matchingEntities = contractSubjects.filter(
            (recipeEntity) => canonicalRecipeEntityType(recipeEntity) === contractField.entityType
        );
        return matchingEntities.map((recipeEntity) => ({
            recipeEntity,
            fieldPath: contractField.fieldPath,
        }));
    });
    const fieldEvidence = matchingEntityFields.length ? (
        <span aria-hidden="true" className="kismet-contract-field-evidence">
            {matchingEntityFields.map(({ recipeEntity, fieldPath }, fieldIndex) => (
                <Kismet.Field
                    key={`${fieldPath}-${fieldIndex}`}
                    itemId={`${itemId ?? `${implementation}:${contract}`}:${'id' in recipeEntity ? String(recipeEntity.id) : 'entity'}:${fieldPath}:${fieldIndex}`}
                    entity={recipeEntity}
                    field={fieldPath as never}
                    implementation={implementation}
                />
            ))}
        </span>
    ) : null;
    const contractSubject = contractSubjects.find((recipeEntity) =>
        contractDefinition?.fields.some(
            (contractField) => canonicalRecipeEntityType(recipeEntity) === contractField.entityType
        )
    );
    const repeatedContractEntities = [
        ...new Map(
            matchingEntityFields.map(({ recipeEntity }) => [
                'id' in recipeEntity ? String(recipeEntity.id) : recipeEntity,
                recipeEntity,
            ])
        ).values(),
    ];
    if (contract === 'property-review-list' && contractDefinition) {
        const reviewEntities = contractSubjects.filter(
            (recipeEntity) => canonicalRecipeEntityType(recipeEntity) === 'vacationRentalReview'
        );
        return (
            <>
                {reviewEntities.map((reviewEntity) => (
                    <Kismet.Contract
                        key={`${itemId ?? implementation}:${'id' in reviewEntity ? String(reviewEntity.id) : 'review'}`}
                        as={as}
                        className={className}
                        contract={contract}
                        itemId={`${itemId ?? `${implementation}:${contract}`}:${'id' in reviewEntity ? String(reviewEntity.id) : 'review'}`}
                        implementation={implementation}
                        subject={reviewEntity}
                    >
                        <span aria-hidden="true" className="kismet-contract-field-evidence">
                            {contractDefinition.fields
                                .filter(
                                    (contractField) =>
                                        contractField.required &&
                                        contractField.entityType === 'vacationRentalReview'
                                )
                                .map((contractField) => (
                                    <Kismet.Field
                                        key={contractField.fieldPath}
                                        entity={reviewEntity}
                                        field={contractField.fieldPath as never}
                                        implementation={implementation}
                                    />
                                ))}
                        </span>
                    </Kismet.Contract>
                ))}
                {children}
            </>
        );
    }
    if (contractDefinition && repeatedContractEntities.length > 1) {
        return (
            <>
                {repeatedContractEntities.map((repeatedEntity) => {
                    const repeatedEntityId =
                        'id' in repeatedEntity ? String(repeatedEntity.id) : 'entity';
                    const repeatedEntityFields = matchingEntityFields.filter(
                        ({ recipeEntity }) => recipeEntity === repeatedEntity
                    );
                    const repeatedEntitySlug =
                        'slug' in repeatedEntity && typeof repeatedEntity.slug === 'string'
                            ? repeatedEntity.slug
                            : undefined;
                    const repeatedEntityTitle =
                        'title' in repeatedEntity && typeof repeatedEntity.title === 'string'
                            ? repeatedEntity.title
                            : undefined;
                    return (
                        <Kismet.Contract
                            key={`${itemId ?? implementation}:${repeatedEntityId}`}
                            as={as}
                            className={className}
                            contract={contract}
                            itemId={`${itemId ?? `${implementation}:${contract}`}:${repeatedEntityId}`}
                            implementation={implementation}
                            subject={repeatedEntity}
                        >
                            <span aria-hidden="true" className="kismet-contract-field-evidence">
                                {repeatedEntityFields.map(({ fieldPath }, fieldIndex) => (
                                    <Kismet.Field
                                        key={`${fieldPath}-${fieldIndex}`}
                                        itemId={`${itemId ?? `${implementation}:${contract}`}:${repeatedEntityId}:${fieldPath}`}
                                        entity={repeatedEntity}
                                        field={fieldPath as never}
                                        implementation={implementation}
                                    />
                                ))}
                            </span>
                            {contract === 'blog-card' &&
                            repeatedEntitySlug &&
                            repeatedEntityTitle ? (
                                <a
                                    href={`/blog/${repeatedEntitySlug}`}
                                    aria-label={repeatedEntityTitle}
                                >
                                    <Kismet.Field
                                        entity={repeatedEntity}
                                        field="title"
                                        implementation={implementation}
                                    />
                                </a>
                            ) : null}
                        </Kismet.Contract>
                    );
                })}
                {children}
            </>
        );
    }
    if (contractDefinition)
        return (
            <Kismet.Contract
                as={as}
                className={className}
                contract={contract}
                itemId={itemId ?? `${implementation}:${contract}`}
                implementation={implementation}
                subject={contractSubject}
            >
                {fieldEvidence}
                {children}
            </Kismet.Contract>
        );
    const ContractElement = as;
    const contractEntity = contractSubjects[0];
    const entityId =
        contractEntity && 'id' in contractEntity ? String(contractEntity.id) : undefined;
    return (
        <ContractElement
            className={className}
            data-kismet-contract={contract}
            data-kismet-item-id={itemId ?? `${implementation}:${contract}`}
            data-kismet-implementation={implementation}
            data-kismet-entity-id={entityId}
        >
            {fieldEvidence}
            {children}
        </ContractElement>
    );
}
