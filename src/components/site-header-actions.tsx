'use client';

/**
 * The header's right side: ONE pill holding the menu icon and the guest avatar
 * (with the saved-homes count from this site's one guest saves store). It opens a
 * drawer with every site link, Account included. Drawer pattern from the production
 * Next sites (home-team-site SiteMenuDrawer); "List your home" lives in the drawer
 * instead of competing with booking in the bar.
 */
import Link from '@/components/site-link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useGuestSaves } from '@/components/guest-saves/use-guest-saves';

export type SiteMenuLink = { readonly label: string; readonly href: string };

const subscribeToNothing = () => () => {};

export function SiteHeaderActions({
    collectionSlug,
    menuLinks,
    hostLink,
    accountControl,
}: {
    readonly collectionSlug: string;
    readonly menuLinks: readonly SiteMenuLink[];
    readonly hostLink: SiteMenuLink;
    /** The profile card at the top of the drawer (GuestAccountControl triggerVariant="card"). */
    readonly accountControl?: ReactNode;
}) {
    const { guestSavesSnapshot } = useGuestSaves(collectionSlug);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const savedHomesCount = guestSavesSnapshot.hydrated ? guestSavesSnapshot.count : 0;
    // Portaled to <body> so the sticky header's stacking context cannot trap the drawer.
    const portalTarget = useSyncExternalStore(
        subscribeToNothing,
        () => document.body,
        () => null
    );

    useEffect(() => {
        if (!isMenuOpen) return;
        const closeOnEscape = (keyEvent: KeyboardEvent) => {
            if (keyEvent.key === 'Escape') setIsMenuOpen(false);
        };
        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [isMenuOpen]);

    const closeMenu = () => setIsMenuOpen(false);
    // A menu link navigates; the drawer closes when the route changes.
    const pathname = usePathname();
    const [menuPathname, setMenuPathname] = useState(pathname);
    if (menuPathname !== pathname) {
        setMenuPathname(pathname);
        setIsMenuOpen(false);
    }

    return (
        <div className="site-header-actions">
            <button
                type="button"
                className="site-menu-pill"
                aria-label={
                    savedHomesCount > 0
                        ? `Open menu and account, ${savedHomesCount} saved ${savedHomesCount === 1 ? 'home' : 'homes'}`
                        : 'Open menu and account'
                }
                aria-expanded={isMenuOpen}
                aria-controls="site-menu-drawer"
                onClick={() => setIsMenuOpen(true)}
            >
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                >
                    <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
                <span className="site-menu-pill__avatar" aria-hidden="true">
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.5-8 5.6V21h16v-1.4c0-3.1-3.6-5.6-8-5.6Z" />
                    </svg>
                    {savedHomesCount > 0 ? (
                        <span className="site-menu-pill__count">
                            {savedHomesCount > 99 ? '99+' : savedHomesCount}
                        </span>
                    ) : null}
                </span>
            </button>
            {portalTarget
                ? createPortal(
                      <>
                          <button
                              type="button"
                              className="site-menu-drawer__scrim"
                              data-open={isMenuOpen}
                              aria-label="Close menu"
                              tabIndex={-1}
                              onClick={closeMenu}
                          />
                          <div
                              id="site-menu-drawer"
                              className="site-menu-drawer"
                              data-open={isMenuOpen}
                              role="dialog"
                              aria-modal="true"
                              aria-label="Menu"
                              aria-hidden={!isMenuOpen}
                              inert={!isMenuOpen}
                          >
                              <div className="site-menu-drawer__top">
                                  <span className="site-menu-drawer__eyebrow">Menu</span>
                                  <button
                                      type="button"
                                      className="site-menu-drawer__close"
                                      aria-label="Close menu"
                                      onClick={closeMenu}
                                  >
                                      <svg
                                          width="18"
                                          height="18"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="1.8"
                                          strokeLinecap="round"
                                          aria-hidden="true"
                                      >
                                          <path d="M6 6l12 12M18 6L6 18" />
                                      </svg>
                                  </button>
                              </div>
                              {accountControl ? (
                                  <div className="site-menu-drawer__account">{accountControl}</div>
                              ) : null}
                              <nav className="site-menu-drawer__nav" aria-label="Site menu">
                                  {menuLinks.map((menuLink) => (
                                      <Link key={menuLink.href} href={menuLink.href}>
                                          {menuLink.label}
                                      </Link>
                                  ))}
                              </nav>
                              <Link className="site-menu-drawer__host" href={hostLink.href}>
                                  {hostLink.label}
                              </Link>
                          </div>
                      </>,
                      portalTarget
                  )
                : null}
        </div>
    );
}
