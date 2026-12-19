import Link from '@/components/site-link';
import type { ReactNode } from 'react';
import { AgentEntryRow } from '@/agent-components';
import { agentEntry } from '@/lib/agent-site';
import { brand, copy } from './profile';
import { brandName, Wordmark } from './wordmark';
import styles from './footer.module.css';

export async function EditorialFooter({ discovery }: { readonly discovery: ReactNode }) {
    const entry = await agentEntry();
    return (
        <footer className={styles.footer} id="site-footer">
            <div className={styles.inner}>
                <div className={styles.directory}>
                    <div className={styles.identity}>
                        <Link href="/" className={styles.brand}>
                            {brand.logo ? (
                                <img src={brand.logo.src} alt={brand.logo.alt} width={brand.logo.width} height={brand.logo.height} />
                            ) : <Wordmark />}
                        </Link>
                        <Link href="/properties" className={styles.find}>
                            {copy.navigation.findStay} <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                    <nav aria-label="Explore the site">
                        <h2>{copy.footer.explore}</h2>
                        <Link href="/groups">{copy.navigation.destinations}</Link>
                        <Link href="/blog">{copy.footer.journal}</Link>
                    </nav>
                    <nav aria-label="Company information">
                        <h2>{copy.footer.company}</h2>
                        <Link href="/about">{copy.footer.about}</Link>
                        <Link href="/contact">{copy.footer.contact}</Link>
                        <Link href="/property-management">{copy.footer.owners}</Link>
                    </nav>
                    {entry && (
                        <section className={styles.planning} aria-label="Trip planning">
                            <h2>Plan with an AI agent</h2>
                            <AgentEntryRow entry={entry} markClassName={styles.agentMark} linkClassName={styles.agentLink} />
                        </section>
                    )}
                </div>
            </div>
            <div className={styles.imprint}>
                <div className={styles.inner}>
                    <span>© {new Date().getFullYear()} {brandName}</span>
                    {discovery}
                </div>
            </div>
        </footer>
    );
}
