import Image from 'next/image';
import Link from '@/components/site-link';
import type { ThemePropertyProps } from '@/themes/types';
import { copy } from './profile';
import styles from './editorial.module.css';

export function EditorialProperty({
    children,
    hasPhoto,
    photoPreviews,
    capacity,
}: ThemePropertyProps) {
    const facts = [
        { label: copy.property.guests, value: capacity.maxGuests },
        { label: copy.property.bedrooms, value: capacity.bedrooms },
        { label: copy.property.bathrooms, value: capacity.bathrooms },
    ].filter(({ value }) => typeof value === 'number');
    return (
        <main id="main-content" className={styles.property} data-photo={hasPhoto ? '' : undefined}>
            {hasPhoto && (
                <>
                    <span className={styles.photoLabel} aria-hidden="true">
                        {photoPreviews.length > 0 && (
                            <span className={styles.photoPreviews}>
                                {photoPreviews.map((src) => (
                                    <Image
                                        key={src}
                                        src={src}
                                        width={36}
                                        height={24}
                                        alt=""
                                        unoptimized
                                    />
                                ))}
                            </span>
                        )}
                        {copy.property.photos}
                    </span>
                    <dl className={styles.capacity}>
                        {facts.map(({ label, value }) => (
                            <div key={label}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>
                </>
            )}
            {children}
            <nav
                className={`${styles.content} ${styles.propertyNav}`}
                aria-label={copy.navigation.label}
            >
                <Link href="/properties">{copy.property.backToStays}</Link>
            </nav>
        </main>
    );
}
