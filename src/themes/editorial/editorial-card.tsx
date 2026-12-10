import Image from 'next/image';
import styles from './editorial-card.module.css';
export function EditorialCard({
    title,
    description,
    image,
    href,
    category,
}: {
    title: string;
    description?: string;
    image: { url: string; alt: string };
    href: string;
    category?: string;
}) {
    return (
        <article className={styles.card}>
            <a href={href}>
                <Image unoptimized width={960} height={640} src={image.url} alt={image.alt} />
                <div>
                    {category && <small>{category}</small>}
                    <h2>{title}</h2>
                    {description && <p>{description}</p>}
                </div>
            </a>
        </article>
    );
}
