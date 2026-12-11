import { EditorialGroup } from './group';
import type { StarterTheme } from '@/themes/types';
import { brandName } from './wordmark';
import { EditorialHeader } from './header';
import { EditorialHome } from './home';
import { EditorialResults } from './results';
import { EditorialResultsMap } from './results-map';
import { EditorialProperty } from './property';
import { EditorialFooter } from './footer';
import { EditorialSearch } from './search';
import styles from './editorial.module.css';

export const editorialTheme: StarterTheme = {
    bodyClassName: styles.theme,
    brandName,
    Header: EditorialHeader,
    Search: EditorialSearch,
    Home: EditorialHome,
    Group: EditorialGroup,
    ResultsMap: EditorialResultsMap,
    Results: EditorialResults,
    Property: EditorialProperty,
    Footer: EditorialFooter,
};
