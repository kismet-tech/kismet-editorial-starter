/**
 * Framework-native result controls shared by group and search routes, on the
 * canonical stay URL (Linear KIS-17819; contract: KIS-17817 stay-query).
 * Reference: Kismet-SDK/thoughts/ledgers/LEDGER-kismet-recipe-conformance.md.
 *
 * Reads and writes go ONLY through the SDK's `useStayQuery`: `sort` is a data
 * key — the results re-read carries the SortKey to the list call, so the data
 * client orders the whole set server-side (Linear KIS-17774; contract:
 * KIS-17770) — `sheet` is the UI-only quick-view key (shallow write, no
 * server re-read), and filter inputs use canonical `StayUrlParam` names
 * (`pets`, `guests`) submitted as a plain GET form.
 */
'use client';
import type { VacationRentalSummary } from '@kismet-tech/sdk';
import { useRouter } from 'next/navigation';
import {
    KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS,
    useStayQuery,
    type SortKey,
} from '@kismet-tech/sdk/react';
import { PropertyCard } from '@/components/cards';
import { RecipeContract, RecipeExample } from '@/components/recipes/recipe-example';

/**
 * The Sort element's option labels (Elements parity, KIS-7417) mapped 1:1
 * onto the ONE canonical SDK sort enum: `satisfies Record<SortKey, string>`
 * makes a missing or invented option a compile error, so the dropdown can
 * never drift from the vocabulary the list endpoint accepts (KIS-17774;
 * contract: KIS-17770). `bedrooms` and `sleeps` order ascending in the SDK,
 * so the labels make no "most" claim.
 */
const STAY_SORT_LABELS_BY_SORT_KEY = {
    recommended: 'Best Match',
    'price-asc': 'Price: Low to High',
    'price-desc': 'Price: High to Low',
    'name-asc': 'Name: A\u2013Z',
    bedrooms: 'Bedrooms',
    sleeps: 'Sleeps',
} as const satisfies Record<SortKey, string>;

const STAY_SORT_OPTIONS: readonly { readonly sortKey: SortKey; readonly sortLabel: string }[] =
    Object.entries(STAY_SORT_LABELS_BY_SORT_KEY).map(([sortKey, sortLabel]) => ({
        sortKey: sortKey as SortKey,
        sortLabel,
    }));

interface PropertyResultsProps {
    readonly vacationRentals: readonly VacationRentalSummary[];
}

export function PropertyResults({ vacationRentals }: PropertyResultsProps) {
    const nextRouter = useRouter();
    const [stayQuery, updateStayQuery] = useStayQuery({ router: nextRouter });
    const selectedStaySortKey = stayQuery.sort;

    return (
        <RecipeExample recipeId="property-results" className="property-results-recipe">
            <RecipeContract
                contract="results-page"
                implementation="fixtures-starter/property-results"
            >
                {/* KIS-21552: the SDK's declarative WebMCP filter preset declares
                    this form as the stay-filters tool; the canonical input
                    names (`pets`, `guests`) are its parameters. */}
                <form
                    className="results-toolbar"
                    method="get"
                    action="/properties"
                    {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.stayFilters.formAttributes}
                >
                    <fieldset data-results-filter>
                        <legend>Filter stays</legend>
                        <label>
                            <input
                                name="pets"
                                type="checkbox"
                                value="1"
                                defaultChecked={stayQuery.pets !== undefined}
                                {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.stayFilters
                                    .petsAllowedParameters}
                            />{' '}
                            Pet-friendly
                        </label>
                        <label>
                            <input
                                name="guests"
                                type="number"
                                min="1"
                                max="16"
                                placeholder="Guests"
                                defaultValue={stayQuery.guests > 2 ? stayQuery.guests : undefined}
                                {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.stayFilters
                                    .minGuestsParameters}
                            />
                        </label>
                    </fieldset>
                    <button className="button button-secondary" type="submit">
                        Update results
                    </button>
                </form>
                <label data-results-sort>
                    Sort{' '}
                    <select
                        value={selectedStaySortKey}
                        onChange={(sortChangeEvent) =>
                            updateStayQuery({ sort: sortChangeEvent.target.value as SortKey })
                        }
                    >
                        {STAY_SORT_OPTIONS.map(({ sortKey, sortLabel }) => (
                            <option value={sortKey} key={sortKey}>
                                {sortLabel}
                            </option>
                        ))}
                    </select>
                </label>
                <div className="results-layout">
                    <div>
                        <p className="results-meta">
                            {vacationRentals.length} stays in this collection
                        </p>
                        <div className="results-grid">
                            {vacationRentals.map((vacationRental) => (
                                <div key={vacationRental.id}>
                                    <PropertyCard property={vacationRental} />
                                    <details
                                        data-results-quick-view
                                        className="quick-view"
                                        open={stayQuery.sheet === vacationRental.slug}
                                        onToggle={(quickViewToggleEvent) =>
                                            updateStayQuery({
                                                sheet: quickViewToggleEvent.currentTarget.open
                                                    ? vacationRental.slug
                                                    : undefined,
                                            })
                                        }
                                    >
                                        <summary>Quick view</summary>
                                        <p>{vacationRental.shortSummary}</p>
                                        <small>
                                            Availability and nightly values remain indicative until
                                            checkout.
                                        </small>
                                    </details>
                                </div>
                            ))}
                        </div>
                    </div>
                    <aside
                        data-results-map
                        className="results-map"
                        aria-label="Approximate property map"
                    >
                        <p className="eyebrow">Approximate map</p>
                        <h2>Find your stretch of coast</h2>
                        {vacationRentals.map((vacationRental, vacationRentalIndex) => (
                            <a href={`/properties/${vacationRental.slug}`} key={vacationRental.id}>
                                <span>{vacationRentalIndex + 1}</span>
                                {vacationRental.name}
                                <small>{vacationRental.location?.locality}</small>
                            </a>
                        ))}
                    </aside>
                </div>
            </RecipeContract>
        </RecipeExample>
    );
}
