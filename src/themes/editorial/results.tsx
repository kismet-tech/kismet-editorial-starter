import type { ThemeResultsProps } from '@/themes/types';
import { Listings } from './listings';
import styles from './editorial.module.css';

export function EditorialResults({ search, title, detail, children, count }: ThemeResultsProps) {
    return (
        <main id="main-content" className={`${styles.content} ${styles.resultsPage}`}>
            <Listings count={count} title={title} search={search} detail={detail}>
                {children}
            </Listings>
        </main>
    );
}
