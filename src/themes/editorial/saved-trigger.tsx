'use client';

import { StayAccountTrigger } from '@kismet-tech/fixtures';
import { useRouter } from 'next/navigation';
import styles from './editorial.module.css';

export function SavedTrigger() {
    const router = useRouter();
    return (
        <div className={styles.savedTrigger}>
            <StayAccountTrigger onOpenAccount={() => router.push('/account')} />
        </div>
    );
}
