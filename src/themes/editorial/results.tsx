import type { ThemeResultsProps } from '@/themes/types';
import { Listings } from './listings';
import styles from './editorial.module.css';

export function EditorialResults({ search, title, detail, children, count }: ThemeResultsProps) {
    return (
        <main id="main-content" className={`${styles.content} ${styles.resultsPage}`}>
            {search}
            {detail}
            <Listings count={count} title={title}>
                {children}
            </Listings>
        </main>
    );
}
