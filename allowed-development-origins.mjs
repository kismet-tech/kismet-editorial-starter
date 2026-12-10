/**
 * Hostnames the Next dev server serves client code to.
 * Plan: Kismet-ubo8ij.8 (first run works on any origin, not just 127.0.0.1).
 * Next's allowedDevOrigins takes hostnames, so the site URL is reduced to its hostname.
 */
export function allowedDevelopmentOrigins(environment) {
    const siteUrlHostname = hostnameFromUrl(environment.NEXT_PUBLIC_SITE_URL);
    const additionalHostnames = (environment.KISMET_ALLOWED_DEV_ORIGINS ?? '')
        .split(',')
        .map((developmentHostname) => developmentHostname.trim())
        .filter(Boolean);
    return [
        ...new Set([
            '127.0.0.1',
            ...(siteUrlHostname ? [siteUrlHostname] : []),
            ...additionalHostnames,
        ]),
    ];
}

function hostnameFromUrl(siteUrl) {
    if (!siteUrl) return undefined;
    try {
        return new URL(siteUrl).hostname;
    } catch {
        return undefined;
    }
}
