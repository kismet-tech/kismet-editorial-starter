'use client';

import Image from 'next/image';
import { PhotoGallery, type GalleryPhoto, type PhotoGalleryMode } from './photo-gallery';
import { PhotoGalleryTrigger } from './photo-gallery-trigger';
import styles from './photo-mosaic.module.css';

export type PhotoMosaicLayout = '1x2' | '1x3' | '2x2' | 'hero';

type PhotoMosaicProps = {
    photos: readonly GalleryPhoto[];
    title: string;
    layout?: PhotoMosaicLayout;
    galleryMode?: PhotoGalleryMode;
    showThumbnails?: boolean;
};

export function PhotoMosaic({
    photos,
    title,
    layout = '2x2',
    galleryMode,
    showThumbnails = false,
}: PhotoMosaicProps) {
    const count = layout === 'hero' ? 0 : layout === '1x2' ? 2 : layout === '1x3' ? 3 : 4;
    const rail = photos.slice(1, count + 1);

    return (
        <PhotoGallery
            photos={photos}
            title={title}
            mode={galleryMode}
            renderTrigger={(openAt) => {
                const tile = (photo: GalleryPhoto, index: number) => (
                    <button
                        key={photo.url + '-' + index}
                        type="button"
                        aria-label={'Open photo ' + (index + 1)}
                        aria-haspopup="dialog"
                        onClick={() => openAt(index)}
                    >
                        <Image
                            unoptimized
                            width={960}
                            height={640}
                            src={photo.url}
                            alt={photo.alt ?? ''}
                        />
                    </button>
                );
                return (
                    <section
                        className={styles.mosaic}
                        aria-label={title + ' mosaic'}
                        data-photo-mosaic={layout}
                        data-single={rail.length === 0 || undefined}
                    >
                        <div className={styles.hero} data-photo-hero>
                            {tile(photos[0], 0)}
                        </div>
                        {rail.length > 0 && (
                            <div
                                className={styles.rail}
                                data-photo-rail
                                data-columns={layout === '2x2' && rail.length > 2 ? 2 : 1}
                            >
                                {rail.map((photo, index) => tile(photo, index + 1))}
                            </div>
                        )}

                        <PhotoGalleryTrigger
                            className={styles.all}
                            thumbnails={showThumbnails ? photos : undefined}
                            photoCount={photos.length}
                            onClick={() => openAt(0)}
                        />
                    </section>
                );
            }}
        />
    );
}
