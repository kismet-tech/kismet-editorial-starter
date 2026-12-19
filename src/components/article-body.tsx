import Link from '@/components/site-link';
import type { Article } from '@kismet-tech/sdk/contracts';

type ArticleBlock = Article['body'][number];
type VacationRentalHref = (id: string) => string | undefined;

function Block({
    block,
    vacationRentalHref,
}: {
    block: ArticleBlock;
    vacationRentalHref?: VacationRentalHref;
}) {
    switch (block.type) {
        case 'prose':
            // Prose HTML is sanitized by the Developer API at its projection
            // boundary (contract v0.7.1+): scripts, event handlers, embeds, and
            // non-http(s)/mailto URLs never reach the wire, so rendering it
            // verbatim here is safe by contract, not by trust.
            return <div className="prose" dangerouslySetInnerHTML={{ __html: block.html }} />;
        case 'image':
            return (
                <figure className="article-figure">
                    {/* Kismet block images are remote CMS media and do not carry dimensions. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={block.url} alt={block.alt ?? ''} loading="lazy" />
                    {block.caption ? <figcaption>{block.caption}</figcaption> : null}
                </figure>
            );
        case 'pullquote':
            return (
                <figure className="article-quote">
                    <blockquote>{block.text}</blockquote>
                    {block.cite ? <figcaption>— {block.cite}</figcaption> : null}
                </figure>
            );
        case 'faq':
            return (
                <section className="article-faq" aria-label="Frequently asked questions">
                    {block.items.map((item) => (
                        <details key={item.q}>
                            <summary>{item.q}</summary>
                            <p>{item.a}</p>
                        </details>
                    ))}
                </section>
            );
        case 'property': {
            const href = vacationRentalHref?.(block.vacationRentalId);
            return href ? (
                <aside className="article-property">
                    <p className="eyebrow">Related stay</p>
                    <Link href={href}>View this vacation rental →</Link>
                </aside>
            ) : null;
        }
        case 'redacted':
            return null;
    }
}

export function ArticleBody({
    article,
    vacationRentalHref,
}: {
    article: Article;
    vacationRentalHref?: VacationRentalHref;
}) {
    return (
        <div className="article-body">
            {article.body.map((block, index) => (
                <Block
                    block={block}
                    vacationRentalHref={vacationRentalHref}
                    key={`${block.type}-${index}`}
                />
            ))}
        </div>
    );
}
