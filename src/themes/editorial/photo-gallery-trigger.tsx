'use client';

import Image from 'next/image';
import styles from './photo-gallery.module.css';

type PhotoGalleryTriggerProps = {
    photoCount: number;
    thumbnails?: readonly { url: string }[];
    onClick: () => void;
    className?: string;
};

export function PhotoGalleryTrigger({
    photoCount,
    onClick,
    className,
    thumbnails,
}: PhotoGalleryTriggerProps) {
    return (
        <button
            type="button"
            className={className ? styles.open + ' ' + className : styles.open}
            aria-haspopup="dialog"
            onClick={onClick}
        >
            {thumbnails && thumbnails.length > 0 && (
                <span className={styles.stack} aria-hidden="true">
                    {thumbnails.slice(0, 3).map(({ url }, index) => (
                        <Image
                            key={url + index}
                            unoptimized
                            alt=""
                            width={24}
                            height={24}
                            src={url}
                        />
                    ))}
                </span>
            )}
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                    d="M2 2h4v4H2zM10 2h4v4h-4zM2 10h4v4H2zM10 10h4v4h-4z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
            </svg>
            {photoCount === 1 ? 'See photo' : 'See all photos'}
        </button>
    );
}
