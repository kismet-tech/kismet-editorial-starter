'use client';
import styles from './private-offer-indicator.module.css';

export type PrivateOfferRow = {
    id: string;
    title: string;
    description?: string;
    hero?: { src: string; alt: string };
    pricing?: { amount: string; basis?: string; modification?: string };
    modificationLabel?: string;
};

export function PrivateOfferList({
    offers,
    onSelect,
    onModify,
}: {
    offers: readonly PrivateOfferRow[];
    onSelect: (id: string) => void;
    onModify?: (id: string) => void;
}) {
    return (
        <ul className={styles.rows} aria-label="Private offers">
            {offers.map((offer) => (
                <li key={offer.id} className={styles.row}>
                    {offer.hero && (
                        // oxlint-disable-next-line next/no-img-element -- The host supplies its own media URLs.
                        <img
                            className={styles.photo}
                            src={offer.hero.src}
                            alt={offer.hero.alt}
                            loading="lazy"
                        />
                    )}
                    <div className={styles.copy}>
                        <button
                            type="button"
                            className={styles.title}
                            onClick={() => onSelect(offer.id)}
                        >
                            {offer.title}
                        </button>
                        {offer.description && <p>{offer.description}</p>}
                        {offer.pricing && (
                            <div className={styles.price}>
                                <strong>{offer.pricing.amount}</strong> {offer.pricing.basis}
                                {offer.pricing.modification && (
                                    <small>{offer.pricing.modification}</small>
                                )}
                            </div>
                        )}
                        {offer.modificationLabel && onModify && (
                            <button
                                type="button"
                                className={styles.modify}
                                onClick={() => onModify(offer.id)}
                            >
                                {offer.modificationLabel}
                            </button>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    );
}
