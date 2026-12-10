'use client';

import { usePathname, useRouter } from 'next/navigation';
import { RecipeExample } from '@/components/recipes/recipe-example';
import type { ThemeSearchProps } from '@/themes/types';
import { copy } from './profile';
import { StaySearchBar } from './search-bar';

export function EditorialSearch({ groups }: ThemeSearchProps) {
    const router = useRouter();
    const path = usePathname();
    return (
        <RecipeExample recipeId="stay-search-form">
            <StaySearchBar
                groups={groups}
                labels={copy.search}
                navigate={(href) => router.push(href)}
                stayRouter={path === '/' || path === '/properties' ? router : undefined}
            />
        </RecipeExample>
    );
}
