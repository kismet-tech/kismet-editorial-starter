/**
 * The menu drawer's account entry: a profile card at the top of the drawer.
 * Ported from buckhorn-hollow-site (KIS-22623, approved from real screenshots,
 * claude.ai/artifact/TumHBiYwFptG2s442Wrfk8). Signed in it shows the guest's
 * name and stay/saved counts; signed out the same card invites sign-in.
 * The whole card opens the account dialog.
 */
import type { GuestSelf } from '@kismet-tech/sdk/contracts';

/** "Nathaniel Sena" → "NS" (at most two letters); "" when there is no name. */
function guestInitials(guestName: string): string {
    return guestName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((namePart) => namePart[0]?.toUpperCase() ?? '')
        .join('');
}

function countLabel(
    itemCount: number,
    hasMoreItems: boolean,
    singularNoun: string,
    pluralNoun: string
): string {
    return `${itemCount}${hasMoreItems ? '+' : ''} ${itemCount === 1 && !hasMoreItems ? singularNoun : pluralNoun}`;
}

export function guestAccountCardSummary(account: GuestSelf): string {
    const stayCountLabel = countLabel(
        account.bookings.data.length,
        Boolean(account.bookings.page.nextCursor),
        'stay',
        'stays'
    );
    const savedCountLabel = countLabel(
        account.saves.data.length,
        Boolean(account.saves.page.nextCursor),
        'saved',
        'saved'
    );
    return `${stayCountLabel} · ${savedCountLabel}`;
}

export function GuestAccountCardTrigger({
    account,
    onOpen,
}: {
    readonly account: GuestSelf | null;
    readonly onOpen: () => void;
}) {
    const guestName = account
        ? account.identity.displayName?.trim() || account.identity.email || 'Your account'
        : null;
    return (
        <button
            className="account-trigger account-trigger-card"
            aria-label={guestName ? `Your account: ${guestName}` : 'Sign in to your account'}
            data-kismet-action-id="guest-auth:open"
            type="button"
            onClick={onOpen}
        >
            <span className="account-card-avatar" aria-hidden="true">
                {guestName ? (
                    guestInitials(guestName).charAt(0)
                ) : (
                    <svg
                        viewBox="0 0 24 24"
                        width="22"
                        height="22"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        focusable="false"
                    >
                        <circle cx="12" cy="8" r="3.5" />
                        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                    </svg>
                )}
            </span>
            <span className="account-card-text">
                <span className="account-card-eyebrow">Your account</span>
                <span className="account-card-name">{guestName ?? 'Sign in'}</span>
                <span className="account-card-summary">
                    {account ? guestAccountCardSummary(account) : 'Save homes and see your stays'}
                </span>
            </span>
            <span className="account-card-chevron" aria-hidden="true">
                ›
            </span>
        </button>
    );
}
