/**
 * The search island ("ActionBar") of the fixtures starter, on the canonical
 * stay URL (Linear KIS-17819; contract: KIS-17817 stay-query).
 *
 * The form fields ARE the canonical `StayUrlParam` keys — `checkIn`,
 * `checkOut`, `guests`, `group`, `pets`. Submission is serialized with the
 * SDK's `stayQueryToSearchParams`, so the submitted query carries exactly the
 * canonical keys with defaults omitted, and the results page parses it back
 * with `parseStayQuery`. Values are prefilled from the current stay query,
 * so dates, guests and filters survive a reload and a shared link.
 */
'use client';
import { usePathname, useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import type { BookableProductGroup } from '@kismet-tech/sdk/contracts';
import {
    KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS,
    stayQueryToSearchParams,
    useStayQuery,
} from '@kismet-tech/sdk/react';
import { StayDatesField } from '@kismet-tech/fixtures';
import { RecipeExample } from '@/components/recipes/recipe-example';

export function SearchPanel({ groups = [] }: { groups?: readonly BookableProductGroup[] }) {
    const nextRouter = useRouter();
    // KIS-20856: one stay for the search bar, island and property calendar.
    const pathname = usePathname();
    const [stayQuery, updateStayQuery] = useStayQuery(
        pathname.startsWith('/properties') ? { router: nextRouter } : {}
    );

    function submitStaySearch(searchFormEvent: FormEvent<HTMLFormElement>) {
        searchFormEvent.preventDefault();
        const stayFormData = new FormData(searchFormEvent.currentTarget);
        const submittedStayQuery = stayQueryToSearchParams({
            ...stayQuery,
            checkIn: String(stayFormData.get('checkIn') ?? '') || undefined,
            checkOut: String(stayFormData.get('checkOut') ?? '') || undefined,
            guests: Number(stayFormData.get('guests')) || 2,
            group: String(stayFormData.get('group') ?? '') || undefined,
        });
        const canonicalStaySearch = submittedStayQuery.toString();
        nextRouter.push(canonicalStaySearch ? `/properties?${canonicalStaySearch}` : '/properties');
    }

    return (
        <RecipeExample recipeId="stay-search-form" className="search-recipe">
            {/* The action is the COLLECTION route (`/properties/`) the site-check
          grades: the form itself must target the results route with the
          canonical stay params as named inputs (content/search-linkage).
          KIS-21552: the SDK's declarative WebMCP attributes declare the form
          as the stay-search tool; the stay-query contract field names
          (checkIn, checkOut, guests — StayDatesField's hidden inputs and the
          guests field) become the tool parameters. */}
            <form
                className="search-panel"
                action="/properties/"
                data-kismet-contract="stay-query"
                onSubmit={submitStaySearch}
                {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.staySearch.formAttributes}
            >
                <StayDatesField
                    checkIn={stayQuery.checkIn ?? ''}
                    checkOut={stayQuery.checkOut ?? ''}
                    onDatesChange={(checkIn, checkOut) =>
                        updateStayQuery({
                            checkIn: checkIn || undefined,
                            checkOut: checkOut || undefined,
                        })
                    }
                />
                <div className="field">
                    <label htmlFor="group">Area or collection</label>
                    <select
                        id="group"
                        name="group"
                        value={stayQuery.group ?? ''}
                        onChange={(event) =>
                            updateStayQuery({ group: event.currentTarget.value || undefined })
                        }
                    >
                        <option value="">All stays</option>
                        {groups.map((group) => (
                            <option value={group.slug} key={group.id}>
                                {group.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="field">
                    <label htmlFor="guests">Guests</label>
                    <input
                        id="guests"
                        name="guests"
                        type="number"
                        min={1}
                        max={16}
                        value={stayQuery.guests}
                        onChange={(event) =>
                            updateStayQuery({ guests: event.currentTarget.valueAsNumber || 1 })
                        }
                        {...KISMET_DECLARATIVE_WEBMCP_FORM_PRESETS.staySearch.guestsParameters}
                    />
                </div>
                <button className="search-button" type="submit">
                    Search stays
                </button>
            </form>
        </RecipeExample>
    );
}
