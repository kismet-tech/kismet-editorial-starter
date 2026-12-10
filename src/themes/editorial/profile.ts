import { searchLabels } from './search-labels';
import type { ThemeDestination, ThemeLogo } from '@/themes/types';

type BrandProfile = {
    readonly name?: string;
    readonly logo?: ThemeLogo;
    readonly wordmark?: { readonly prefix: string; readonly emphasis?: string };
    readonly heroImage?: { readonly src: string; readonly alt: string };
    readonly heroSlides?: readonly { readonly src: string; readonly alt: string }[];
    readonly destinations?: readonly ThemeDestination[];
};

export const brand: BrandProfile = { name: process.env.NEXT_PUBLIC_SITE_NAME };

export const copy = {
    siteName: 'Stay Collection',
    navigation: {
        label: 'Primary navigation',
        destinations: 'Destinations',
        allDestinations: 'All destinations',
        signIn: 'Sign in',
        findStay: 'Find a stay',
    },
    home: {
        headline: 'Find your next escape.',
        introduction: '',
        destinations: 'Destinations',
        guides: 'Explore area guides',
        guideTitle: 'Travel journal',
        guideCategory: 'Local guides',
        previousDestination: 'Previous destinations',
        nextDestination: 'Next destinations',
    },
    search: searchLabels,
    results: {
        title: 'Find a stay',
        viewLabel: 'Results view',
        list: 'List',
        map: 'Map',
        home: 'home',
        homes: 'homes',
    },
    footer: {
        explore: 'Explore',
        company: 'Company',
        about: 'About',
        contact: 'Contact',
        journal: 'Journal',
        owners: 'Property management',
    },
    property: {
        photos: 'View photos',
        guests: 'Guests',
        bedrooms: 'Bedrooms',
        bathrooms: 'Baths',
        backToStays: 'All stays',
    },
};
