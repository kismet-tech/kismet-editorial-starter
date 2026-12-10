import Link from 'next/link';
import type { ReactNode } from 'react';
import { Wordmark } from './wordmark';
import { copy } from './profile';
import styles from './editorial.module.css';

export function EditorialFooter({ discovery }: { readonly discovery: ReactNode }) {
    return (
        <footer className={styles.footer}>
            <div className={styles.content}>
                <div className={styles.footerLinks}>
                    <Link className={styles.wordmark} href="/">
                        <Wordmark />
                    </Link>
                    <nav aria-label={copy.footer.explore}>
                        <h2>{copy.footer.explore}</h2>
                        <Link href="/properties">{copy.navigation.findStay}</Link>
                        <Link href="/groups">{copy.navigation.destinations}</Link>
                        <Link href="/blog">{copy.footer.journal}</Link>
                    </nav>
                    <nav aria-label={copy.footer.company}>
                        <h2>{copy.footer.company}</h2>
                        <Link href="/about">{copy.footer.about}</Link>
                        <Link href="/contact">{copy.footer.contact}</Link>
                        <Link href="/property-management">{copy.footer.owners}</Link>
                    </nav>
                </div>
                {discovery}
            </div>
        </footer>
    );
}
