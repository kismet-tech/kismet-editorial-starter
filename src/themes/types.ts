import type { KismetGroupDetail } from '@/lib/kismet/data';
import type { BookableProductResultsMapProps } from '@kismet-tech/fixtures';
import type { ComponentType, ReactNode } from 'react';

export type ThemeDestination = {
    readonly name: string;
    readonly href: string;
    readonly region?: string | null;
    readonly image?: { readonly src: string; readonly alt: string };
};

export type ThemeSearchProps = {
    readonly initialGroup?: string;
    readonly groups: readonly {
        readonly id: string;
        readonly name: string;
        readonly slug: string;
    }[];
};

export type ThemeHomeProps = {
    readonly destinations: readonly ThemeDestination[];
    readonly search: ReactNode;
    readonly results: ReactNode;
    readonly count: number;
};

export type ThemeResultsProps = {
    readonly search?: ReactNode;
    readonly title?: string;
    readonly detail?: ReactNode;
    readonly children: ReactNode;
    readonly count: number;
};

export type ThemePropertyProps = {
    readonly children: ReactNode;
    readonly hasPhoto: boolean;
    readonly photoPreviews: readonly string[];
    readonly capacity: {
        readonly maxGuests?: number | null;
        readonly bedrooms?: number | null;
        readonly bathrooms?: number | null;
    };
};

export type ThemeLogo = {
    readonly src: string;
    readonly alt: string;
    readonly width: number;
    readonly height: number;
};

export type ThemeGroupProps = {
    readonly group: KismetGroupDetail;
    readonly memberOffer?: ReactNode;
    readonly search: ReactNode;
    readonly results: ReactNode;
    readonly count: number;
    readonly related: readonly { id: string; slug: string; name: string }[];
};

export type StarterTheme = {
    readonly Group: ComponentType<ThemeGroupProps>;
    readonly bodyClassName: string;
    readonly brandName: string;
    readonly Header: ComponentType<{
        readonly account?: ReactNode;
        readonly destinations: readonly ThemeDestination[];
    }>;
    readonly Search: ComponentType<ThemeSearchProps>;
    readonly Home: ComponentType<ThemeHomeProps>;
    readonly ResultsMap?: ComponentType<BookableProductResultsMapProps>;
    readonly Results: ComponentType<ThemeResultsProps>;
    readonly Property: ComponentType<ThemePropertyProps>;
    readonly Footer: ComponentType<{ readonly discovery: ReactNode }>;
};
