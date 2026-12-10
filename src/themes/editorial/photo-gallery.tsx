'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PhotoGalleryTrigger } from './photo-gallery-trigger';
import styles from './photo-gallery.module.css';

export type GalleryPhoto = { url: string; alt?: string; caption?: string };
export type PhotoGalleryMode = 'lightbox' | 'sheet';

type PhotoGalleryProps = {
    photos: readonly GalleryPhoto[];
    title: string;
    mode?: PhotoGalleryMode;
    renderTrigger?: (openAt: (index: number) => void) => ReactNode;
};

export function PhotoGallery({
    photos,
    title,
    mode = 'lightbox',
    renderTrigger,
}: PhotoGalleryProps) {
    const dialog = useRef<HTMLDialogElement>(null);
    const start = useRef<{ x: number; y: number } | null>(null);
    const sheetPhotos = useRef<Array<HTMLElement | null>>([]);
    const thumbnails = useRef<Array<HTMLButtonElement | null>>([]);
    const [index, setIndex] = useState(0);
    const [opening, setOpening] = useState<{ index: number }>();

    useEffect(() => {
        if (!opening) return;
        dialog.current?.showModal();
        const frame = requestAnimationFrame(() => {
            if (mode === 'sheet') {
                if (opening.index === 0) {
                    dialog.current?.scrollTo({ top: 0 });
                } else {
                    sheetPhotos.current[opening.index]?.scrollIntoView({ block: 'start' });
                }
            } else {
                thumbnails.current[opening.index]?.scrollIntoView({
                    block: 'nearest',
                    inline: 'nearest',
                });
            }
        });
        return () => cancelAnimationFrame(frame);
    }, [opening, mode]);

    if (!photos.length) return null;
    const current = Math.min(index, photos.length - 1);
    const photo = photos[current];

    function select(next: number) {
        if (next < 0 || next >= photos.length) return;
        setIndex(next);
        requestAnimationFrame(() => {
            thumbnails.current[next]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        });
    }

    function openAt(next: number) {
        const selected = Math.max(0, Math.min(next, photos.length - 1));
        setIndex(selected);
        setOpening({ index: selected });
    }

    return (
        <>
            {renderTrigger ? (
                renderTrigger(openAt)
            ) : (
                <PhotoGalleryTrigger photoCount={photos.length} onClick={() => openAt(0)} />
            )}
            <dialog
                ref={dialog}
                aria-label={title}
                data-photo-viewer={mode}
                className={mode === 'sheet' ? styles.sheet : styles.lightbox}
                onClose={() => {
                    setOpening(undefined);
                    start.current = null;
                }}
                onKeyDown={(event) => {
                    if (mode === 'sheet') return;
                    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                        event.preventDefault();
                        select(current + (event.key === 'ArrowRight' ? 1 : -1));
                    }
                }}
            >
                <header className={styles.bar}>
                    {mode === 'lightbox' && (
                        <div className={styles.details}>
                            <strong>{title}</strong>
                            <span className={styles.count} role="status">
                                {current + 1} / {photos.length}
                            </span>
                        </div>
                    )}
                    <button
                        className={styles.close}
                        type="button"
                        aria-label="Close gallery"
                        onClick={() => dialog.current?.close()}
                    >
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20">
                            <path
                                d="m5 5 10 10M15 5 5 15"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </header>
                {mode === 'sheet' ? (
                    <div className={styles.sheetPhotos}>
                        {photos.map((item, i) => (
                            <figure
                                key={item.url + '-' + i}
                                ref={(node) => {
                                    sheetPhotos.current[i] = node;
                                }}
                            >
                                <Image
                                    unoptimized
                                    width={1200}
                                    height={800}
                                    src={item.url}
                                    alt={item.alt ?? item.caption ?? ''}
                                    loading={i < 3 ? 'eager' : 'lazy'}
                                />
                            </figure>
                        ))}
                    </div>
                ) : (
                    <>
                        <div className={styles.stage}>
                            <Image
                                unoptimized
                                width={1200}
                                height={800}
                                src={photo.url}
                                alt={photo.alt ?? photo.caption ?? ''}
                                loading="eager"
                                onTouchStart={(event) => {
                                    const touch = event.touches[0];
                                    start.current = { x: touch.clientX, y: touch.clientY };
                                }}
                                onTouchCancel={() => {
                                    start.current = null;
                                }}
                                onTouchEnd={(event) => {
                                    if (start.current === null) return;
                                    const touch = event.changedTouches[0];
                                    const distance = touch.clientX - start.current.x;
                                    const vertical = touch.clientY - start.current.y;
                                    if (
                                        Math.abs(distance) > 45 &&
                                        Math.abs(distance) > Math.abs(vertical)
                                    )
                                        select(current + (distance < 0 ? 1 : -1));
                                    start.current = null;
                                }}
                            />
                            {photos.length > 1 && (
                                <div className={styles.buttons}>
                                    <button
                                        type="button"
                                        aria-label="Previous photo"
                                        disabled={current === 0}
                                        onClick={() => select(current - 1)}
                                    >
                                        <svg
                                            aria-hidden="true"
                                            width="20"
                                            height="20"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                d="m12 4-6 6 6 6"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </button>
                                    <button
                                        type="button"
                                        aria-label="Next photo"
                                        disabled={current === photos.length - 1}
                                        onClick={() => select(current + 1)}
                                    >
                                        <svg
                                            aria-hidden="true"
                                            width="20"
                                            height="20"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                d="m8 4 6 6-6 6"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>
                        {photos.length > 1 && (
                            <div
                                className={styles.thumbnails}
                                role="group"
                                aria-label="Photo thumbnails"
                            >
                                {photos.map((item, i) => (
                                    <button
                                        key={item.url + '-' + i}
                                        type="button"
                                        ref={(node) => {
                                            thumbnails.current[i] = node;
                                        }}
                                        aria-label={'Show photo ' + (i + 1)}
                                        aria-current={i === current ? 'true' : undefined}
                                        onClick={() => select(i)}
                                    >
                                        <Image
                                            unoptimized
                                            width={96}
                                            height={64}
                                            src={item.url}
                                            alt=""
                                            loading="lazy"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </dialog>
        </>
    );
}
