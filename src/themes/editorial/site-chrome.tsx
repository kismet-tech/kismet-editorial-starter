import { AccountPerks } from './account-perks';
import type { ComponentProps } from 'react';
import type { ReactNode } from 'react';
import styles from './site-chrome.module.css';
type NavLink = { label: string; href: string };
export function SiteChrome({
    brand,
    homeHref,
    links,
    footerLinks,
    account,
    perks,
    children,
}: {
    brand: string;
    homeHref: string;
    links: readonly NavLink[];
    footerLinks: readonly NavLink[];
    account?: ReactNode;
    perks?: ComponentProps<typeof AccountPerks>;
    children?: ReactNode;
}) {
    return (
        <div className={styles.site}>
            <header>
                <a className={styles.brand} href={homeHref}>
                    {brand}
                </a>
                <nav aria-label="Main navigation">
                    {links.map((l) => (
                        <a key={l.href} href={l.href}>
                            {l.label}
                        </a>
                    ))}
                </nav>
                {perks && <AccountPerks {...perks} />}
                {account}
            </header>
            {children}
            <footer>
                <strong>{brand}</strong>
                <nav aria-label="Footer">
                    {footerLinks.map((l) => (
                        <a key={l.href} href={l.href}>
                            {l.label}
                        </a>
                    ))}
                </nav>
            </footer>
        </div>
    );
}
