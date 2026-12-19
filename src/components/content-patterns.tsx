import Link from '@/components/site-link';
import { WireframeMedia } from './wireframe-media';

export type StatItem = {
    label: string;
    value?: string | number;
    note?: string;
};

export function StatsStrip({ items }: { items: readonly StatItem[] }) {
    return (
        <div className="stats-strip">
            {items.map((item) => (
                <div className="stat-item" key={item.label}>
                    <strong>{item.value ?? '—'}</strong>
                    <span>{item.label}</span>
                    {item.note ? <small>{item.note}</small> : null}
                </div>
            ))}
        </div>
    );
}

export function PillarGrid({
    items,
    numbered = false,
}: {
    items: readonly { title: string; description: string }[];
    numbered?: boolean;
}) {
    return (
        <div className="pillar-grid">
            {items.map((item, index) => (
                <article className="pillar" key={item.title}>
                    {numbered ? <span className="guide-index">0{index + 1}</span> : null}
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                </article>
            ))}
        </div>
    );
}

export function TeamGrid({ members }: { members: readonly { name: string; role: string }[] }) {
    return (
        <div className="team-grid">
            {members.map((member, index) => (
                <article className="team-card" key={member.name}>
                    <WireframeMedia label={`Team portrait ${index + 1}`} ratio="portrait" />
                    <div>
                        <h3>{member.name}</h3>
                        <p>{member.role}</p>
                        <small>Developer-owned content slot</small>
                    </div>
                </article>
            ))}
        </div>
    );
}

export function FaqList({ items }: { items: readonly { question: string; answer: string }[] }) {
    return (
        <div className="faq-list">
            {items.map((item) => (
                <details key={item.question}>
                    <summary>{item.question}</summary>
                    <p>{item.answer}</p>
                </details>
            ))}
        </div>
    );
}

export function LeadFormPlaceholder() {
    return (
        <form className="lead-form" id="owner-inquiry" aria-describedby="lead-form-status">
            <div className="form-grid">
                <div className="field">
                    <label htmlFor="owner-name">Name</label>
                    <input id="owner-name" name="name" placeholder="Your name" />
                </div>
                <div className="field">
                    <label htmlFor="owner-email">Email</label>
                    <input
                        id="owner-email"
                        name="email"
                        type="email"
                        placeholder="you@demo.example"
                    />
                </div>
                <div className="field">
                    <label htmlFor="owner-phone">Phone</label>
                    <input id="owner-phone" name="phone" type="tel" placeholder="(000) 000-0000" />
                </div>
                <div className="field">
                    <label htmlFor="owner-bedrooms">Bedrooms</label>
                    <input
                        id="owner-bedrooms"
                        name="bedrooms"
                        inputMode="numeric"
                        placeholder="3"
                    />
                </div>
                <div className="field field-wide">
                    <label htmlFor="owner-address">Property address</label>
                    <input id="owner-address" name="address" placeholder="Street, city, state" />
                </div>
            </div>
            <button className="button button-primary" type="button" disabled>
                Lead endpoint not connected
            </button>
            <p className="truth-note" id="lead-form-status">
                Wireframe only. Connect a customer-selected lead destination before enabling
                submission; Kismet does not yet publish a lead-capture operation.
            </p>
        </form>
    );
}

export function DualAudienceCta() {
    return (
        <section className="dual-cta" aria-label="Next steps">
            <div>
                <p className="eyebrow">Planning a stay?</p>
                <h2>Find the right home.</h2>
                <Link className="button button-primary" href="/properties">
                    Browse properties
                </Link>
            </div>
            <div>
                <p className="eyebrow">Own a home here?</p>
                <h2>Meet the local operator.</h2>
                <Link className="button button-secondary" href="/property-management">
                    Explore management
                </Link>
            </div>
        </section>
    );
}
