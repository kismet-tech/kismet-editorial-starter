/**
 * One source for the connector brief URL that robots.txt and llms.txt both advertise,
 * so `kismet check` sees them agree. The brief is served by this app at /connectors/muse.md.
 * The SDK prints it only when the site URL is https (local http dev omits it from both).
 * Kismet-ubo8ij.8
 */
export function connectorBriefUrl(siteUrl: string): string {
    return `${siteUrl.replace(/\/+$/, '')}/connectors/muse.md`;
}
