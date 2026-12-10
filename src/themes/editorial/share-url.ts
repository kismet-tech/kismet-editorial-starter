// Accept a public product URL from the host, never the visitor's current URL.
export function publicShareUrl(value: string, origin: string): string | null {
    if (!/^(?:https?:\/\/|\/(?!\/))/i.test(value) || value.includes('\\')) return null;
    try {
        const link = new URL(value, origin);
        if (link.username || link.password || !/^https?:$/.test(link.protocol)) return null;
        const path = decodeURIComponent(link.pathname);
        if (
            /%|\\|[?#]|(?:^|\/)(?:private(?:-checkout)?|offers?|checkout|account|auth|login|invite|invitations?|reset|session)(?:\/|$)/i.test(
                path
            )
        )
            return null;
        // The gallery's canonical quick-view route uses two public selectors.
        const params = new URLSearchParams();
        if (link.origin === origin && path.endsWith('/screen/quick-view/')) {
            const property = link.searchParams.get('property');
            if (property && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(property))
                params.set('property', property);
            if (link.searchParams.get('pack') === 'hotel') params.set('pack', 'hotel');
        }
        link.search = params.toString();
        link.hash = '';
        return link.href;
    } catch {
        return null;
    }
}
