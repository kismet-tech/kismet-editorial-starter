import type { ThemeGroupProps } from '@/themes/types';
import { Listings } from './listings';
import { MemberOffer } from './group-member-offer';
import editorial from './editorial.module.css';
import styles from './group.module.css';

export function EditorialGroup({ group, search, results, count, related, memberOffer }: ThemeGroupProps) {
    const landing = group.landingPage;
    const campaign =
        landing?.mode === 'review' &&
        landing.template === 'seasonal-promotion' &&
        landing.offer?.scope.lineId === group.id
            ? landing
            : undefined;
    const hero = campaign?.hero ?? group.media.hero;
    const [intro, ...paragraphs] = (group.description ?? '')
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
    const story = group.content?.bodyHtml;
    const type = group.line?.type;
    const label =
        campaign?.seasonLabel ??
        (type === 'DESTINATION' ? 'Destination' : group.classification.marketingRegion);
    const faqs = group.content?.faqs ?? [];
    const reviews = group.reviews;
    const childIds = new Set(group.children?.map((child) => child.id));
    const otherGroups = related.filter((item) => !childIds.has(item.id) && item.id !== group.parent?.id);
    return (
        <main id="main-content" className={styles.page} data-kismet-group-slug={group.slug}>
            <header className={styles.hero} data-image={Boolean(hero?.url)}>
                <div className={styles.intro}>
                    <a className={styles.back} href="/groups">
                        ← Collections
                    </a>
                    {label && <p className={styles.eyebrow}>{label}</p>}
                    <h1>{group.name}</h1>
                    {intro && <p className={styles.lede}>{intro}</p>}
                    <a className={styles.homesLink} href="#group-homes">
                        Explore the homes <span aria-hidden="true">↓</span>
                    </a>
                </div>
                {hero?.url && (
                    <figure>
                        <img src={hero.url} alt={hero.alt ?? ''} fetchPriority="high" />
                        {campaign?.hero.caption && <figcaption>{campaign.hero.caption}</figcaption>}
                    </figure>
                )}
            </header>
            <div className={editorial.content}>
                {memberOffer ?? (campaign && (
                    <section className={styles.offer} aria-label={campaign.offer.sectionTitle}>
                        <div>
                            <p className={styles.eyebrow}>{campaign.offer.label}</p>
                            <h2>{campaign.offer.sectionTitle}</h2>
                        </div>
                        <div>
                            <p>{campaign.offer.termsSummary}</p>
                            <MemberOffer campaign={campaign} pathname={'/groups/' + group.slug} />
                        </div>
                    </section>
                ))}
                {(story || paragraphs.length > 0) && (
                    <details className={styles.story}>
                        <summary>About {group.name}</summary>
                        <div className={styles.prose}>
                            {paragraphs.map((paragraph, i) => (
                                <p key={i}>{paragraph}</p>
                            ))}
                            {story && <div dangerouslySetInnerHTML={{ __html: story }} />}
                        </div>
                    </details>
                )}
                <div id="group-homes" className={editorial.resultsPage}>
                    {campaign?.edition && <p className={styles.eyebrow}>{campaign.edition}</p>}
                    <Listings
                        title={campaign?.homesTitle ?? 'Homes in this collection'}
                        headingLevel="h2"
                        count={count}
                        search={search}
                    >
                        {results}
                    </Listings>
                </div>
                {Boolean(group.stories?.length) && (
                    <section className={styles.chapter} id="guide">
                        <h2>From the guidebook</h2>
                        <ul>
                            {group.stories?.map((story) => (
                                <li key={story.id}>
                                    <a href={'/blog/' + encodeURIComponent(story.slug)}>{story.title}</a>
                                    {story.excerpt && <p>{story.excerpt}</p>}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                {reviews &&
                    (reviews.featured.length > 0 || (reviews.aggregate?.reviewCount ?? 0) > 0) && (
                        <section className={styles.chapter} id="reviews">
                            <h2>Guest reviews</h2>
                            {reviews.aggregate && reviews.aggregate.reviewCount > 0 && (
                                <p>
                                    {reviews.aggregate.overallRating.toFixed(1)} / 5 ·{' '}
                                    {reviews.aggregate.reviewCount} reviews of these homes
                                </p>
                            )}
                            {reviews.featured.map((review) => (
                                <blockquote key={review.id}>
                                    <p>{review.reviewText}</p>
                                    <cite>
                                        {[
                                            review.reviewerDisplayName || 'Guest',
                                            review.propertyName,
                                            review.channel,
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </cite>
                                </blockquote>
                            ))}
                        </section>
                    )}
                {faqs.length > 0 && (
                    <section className={styles.chapter} id="faqs">
                        <h2>Frequently asked questions</h2>
                        {faqs.map((faq) => (
                            <details key={faq.question}>
                                <summary>{faq.question}</summary>
                                <div
                                    className={styles.prose}
                                    dangerouslySetInnerHTML={{ __html: faq.answerHtml }}
                                />
                            </details>
                        ))}
                    </section>
                )}
                {Boolean(group.children?.length) && (
                    <nav className={styles.chapter} aria-label="Explore this area">
                        <h2>Explore this area</h2>
                        <ul>
                            {group.children?.map((item) => (
                                <li key={item.id}>
                                    <a href={'/groups/' + encodeURIComponent(item.slug)}>{item.name}</a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
                {otherGroups.length > 0 && (
                    <nav className={styles.chapter} aria-label="More collections">
                        <h2>More collections</h2>
                        <ul>
                            {otherGroups.map((item) => (
                                <li key={item.id}>
                                    <a href={'/groups/' + encodeURIComponent(item.slug)}>{item.name}</a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
            </div>
        </main>
    );
}
