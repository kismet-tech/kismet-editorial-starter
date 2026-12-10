'use client';

import Image, { type StaticImageData } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import styles from './photo-hero.module.css';

export type HeroPhoto = { readonly src: string | StaticImageData; readonly alt: string };

export function HeroBackdrop({ photos }: { readonly photos: readonly HeroPhoto[] }) {
    const [frame, setFrame] = useState(0);
    const images = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (photos.length < 2) return;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let timer: number | undefined;
        function updateRotation() {
            window.clearInterval(timer);
            if (motion.matches || document.hidden) return;
            timer = window.setInterval(() => {
                if (images.current?.parentElement?.contains(document.activeElement)) return;
                setFrame((current) => {
                    const next =
                        images.current?.querySelectorAll('img')[(current + 1) % photos.length];
                    return next?.complete && next.naturalWidth > 0 ? current + 1 : current;
                });
            }, 9000);
        }
        updateRotation();
        motion.addEventListener('change', updateRotation);
        document.addEventListener('visibilitychange', updateRotation);
        return () => {
            window.clearInterval(timer);
            motion.removeEventListener('change', updateRotation);
            document.removeEventListener('visibilitychange', updateRotation);
        };
    }, [photos.length]);

    return (
        <div className={styles.heroBackdrop} ref={images}>
            {photos.map(({ src, alt }, index) => (
                <Image
                    key={typeof src === 'string' ? src : src.src}
                    src={src}
                    alt={alt}
                    fill
                    sizes="100vw"
                    preload={index === 0}
                    className={styles.heroFrame}
                    data-current={index === frame % photos.length ? '' : undefined}
                    data-previous={
                        frame > 0 && index === (frame - 1) % photos.length ? '' : undefined
                    }
                    aria-hidden={index !== frame % photos.length}
                    unoptimized={typeof src === 'string' && src.startsWith('https://')}
                />
            ))}
        </div>
    );
}
