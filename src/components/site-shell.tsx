import { isDestination } from '@/lib/kismet/catalog-line';
/**
 * Booking-site navigation for the complete recipe showcase.
 * Reference: Kismet-SDK/thoughts/ledgers/LEDGER-kismet-recipe-conformance.md.
 */
import Link from 'next/link';
import { dataMode, getManager, listBookableProductGroups } from '@/lib/kismet/data';
import { resolveEntityHref } from '@kismet-tech/sdk/links';
import { RecipeExample } from '@/components/recipes/recipe-example';
import { SiteHeaderActions } from '@/components/site-header-actions';
import { GuestAccountControl } from '@/components/guest-account-control';
import { getSiteLinkContext } from '@/lib/kismet/links';
import { isKismetGuestAuthConfigured } from '@/lib/kismet/auth';
import { starterTheme } from '@/themes/active';

export async function SiteHeader() {
    const [manager, siteLinkContext] = await Promise.all([getManager(), getSiteLinkContext()]);
    const guestAuthConfigured = isKismetGuestAuthConfigured();

    if (starterTheme) {
        const destinations = (await listBookableProductGroups()).filter(isDestination).map(({ name, slug }) => ({
            name,
            href:
                resolveEntityHref(
                    { entity: { type: 'bookable_product_group', slug } },
                    { links: siteLinkContext }
                ) ?? '/groups',
        }));
        return (
            <starterTheme.Header
                destinations={destinations}
                account={
                    guestAuthConfigured ? (
                        <GuestAccountControl
                            enabled
                            siteName={starterTheme.brandName}
                            links={siteLinkContext}
                            collectionSlug={manager.slug}
                        />
                    ) : undefined
                }
            />
        );
    }
    const managerInitials = manager.name
        .split(/\s+/)
        .slice(0, 2)
        .map((managerNameWord) => managerNameWord[0])
        .join('');
    return (
        <header className="site-header">
            <nav className="nav shell" aria-label="Primary navigation">
                <Link className="brand" href="/">
                    <span className="brand-mark" aria-hidden="true">
                        {managerInitials}
                    </span>
                    <span>{manager.name}</span>
                </Link>
                <div className="nav-links">
                    <Link href="/properties">Properties</Link>
                    <Link href="/groups">Collections</Link>
                    <Link href="/blog">Coast journal</Link>
                    <SiteHeaderActions
                        collectionSlug={manager.slug}
                        menuLinks={[
                            { label: 'Properties', href: '/properties' },
                            { label: 'Collections', href: '/groups' },
                            { label: 'Coast journal', href: '/blog' },
                            { label: 'About', href: '/about' },
                            ...(guestAuthConfigured
                                ? []
                                : [{ label: 'Account', href: '/account' }]),
                        ]}
                        hostLink={{ label: 'List your home', href: '/property-management' }}
                        accountControl={
                            guestAuthConfigured ? (
                                <GuestAccountControl
                                    enabled
                                    triggerVariant="card"
                                    siteName={manager.name}
                                    links={siteLinkContext}
                                    collectionSlug={manager.slug}
                                />
                            ) : undefined
                        }
                    />
                </div>
            </nav>
        </header>
    );
}

export async function SiteFooter() {
    const manager = await getManager();
    const dataDisclosure = dataMode === 'test' ? 'sample data' : 'your collection data';
    const discovery = (
        <RecipeExample recipeId="ai-readable-site" className="shell footer-bottom">
            <span id="site-intelligence">
                <Link href="/for-agents">Connect an AI agent</Link> ·{' '}
                <Link href="/llms.txt">llms.txt</Link> ·{' '}
                <Link href="/robots.txt">robots.txt</Link>
            </span>
            <span>{dataDisclosure} · No live booking action</span>
        </RecipeExample>
    );

    if (starterTheme) return <starterTheme.Footer discovery={discovery} />;

    return (
        <footer className="site-footer">
            <div className="direct-benefits">
                <div className="shell direct-benefits-grid">
                    <p className="eyebrow">The direct-booking contract</p>
                    <div>
                        <strong>Local relationship</strong>
                        <span>Know who manages the stay.</span>
                    </div>
                    <div>
                        <strong>Published details</strong>
                        <span>Read Kismet-backed property truth.</span>
                    </div>
                    <div>
                        <strong>Pricing clarity</strong>
                        <span>Indicative rates stay labeled—not quoted.</span>
                    </div>
                </div>
            </div>
            <div className="shell footer-grid">
                <div>
                    <h2>{manager.name}</h2>
                    <p>Forkable presentation. Kismet-powered bookable truth.</p>
                </div>
                <div>
                    <h3>Stay</h3>
                    <ul>
                        <li>
                            <Link href="/properties">All properties</Link>
                        </li>
                        <li>
                            <Link href="/groups">Curated collections</Link>
                        </li>
                    </ul>
                </div>
                <div>
                    <h3>Explore</h3>
                    <ul>
                        <li>
                            <Link href="/blog">Coast journal</Link>
                        </li>
                        <li>
                            <Link href="/groups">All collections</Link>
                        </li>
                    </ul>
                </div>
                <div>
                    <h3>Company</h3>
                    <ul>
                        <li>
                            <Link href="/about">About</Link>
                        </li>
                        <li>
                            <Link href="/property-management">Property management</Link>
                        </li>
                        <li>{manager.links.website ?? 'Website mapping pending'}</li>
                    </ul>
                </div>
            </div>
            {discovery}
        </footer>
    );
}
