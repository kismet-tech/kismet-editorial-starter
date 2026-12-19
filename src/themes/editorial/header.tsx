import Image from 'next/image';
import Link from '@/components/site-link';
import type { ReactNode } from 'react';
import type { ThemeDestination } from '@/themes/types';
import { Wordmark } from './wordmark';
import { DestinationMenu } from './destination-menu';
import { SavedTrigger } from './saved-trigger';
import { brand, copy } from './profile';
import styles from './editorial.module.css';

export function EditorialHeader({
    account,
    destinations,
}: {
    readonly account?: ReactNode;
    readonly destinations: readonly ThemeDestination[];
}) {
    const logo = brand.logo;
    return (
        <header className={styles.header}>
            <Link className={styles.wordmark} href="/">
                {logo ? (
                    <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} />
                ) : (
                    <Wordmark />
                )}
            </Link>
            <nav aria-label={copy.navigation.label}>
                <DestinationMenu destinations={destinations} />
                <SavedTrigger />
                {account ?? <Link href="/account/sign-in">{copy.navigation.signIn}</Link>}
                <Link className={styles.headerButton} href="/properties">
                    {copy.navigation.findStay}
                </Link>
            </nav>
        </header>
    );
}
