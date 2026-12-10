import type { ThemeHomeProps } from '@/themes/types';
import { PhotoHero } from './photo-hero';
import { DestinationRail } from './destination-rail';
import { Listings } from './listings';
import { brand, copy } from './profile';
import samplePhoto from './sample-hero.jpg';
import styles from './editorial.module.css';

export function EditorialHome({ destinations, search, results, count }: ThemeHomeProps) {
    const photos = brand.heroSlides?.length
        ? brand.heroSlides
        : [brand.heroImage ?? { src: samplePhoto, alt: '' }];
    const places = brand.destinations ?? [
        ...destinations,
        {
            name: copy.home.guideTitle,
            region: copy.home.guideCategory,
            href: '/blog',
            image: { src: samplePhoto.src, alt: '' },
        },
    ];

    return (
        <main id="main-content">
            <PhotoHero
                headingId="editorial-hero-title"
                photos={photos}
                headline={copy.home.headline}
                introduction={copy.home.introduction}
            >
                {search}
            </PhotoHero>
            {places.length > 0 && <DestinationRail destinations={places} />}
            <div className={styles.content}>
                <Listings count={count} home>
                    {results}
                </Listings>
            </div>
        </main>
    );
}
