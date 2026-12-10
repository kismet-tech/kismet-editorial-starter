/** Phase 3B deterministic TEST auth bridge: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetAuth } from '@/lib/kismet/auth';
import { kismetCsrfCookieName, readCookie } from '@kismet-tech/sdk/next';

export const runtime = 'edge';
export const GET = async (request: Request) => {
    const csrfResponse = await kismetAuth(request).csrf(request);
    if (!csrfResponse.ok) return csrfResponse;

    const isProduction = process.env.NODE_ENV === 'production';
    const csrfCookieName = kismetCsrfCookieName(isProduction);
    const existingCsrfCookieToken = readCookie(request.headers.get('cookie'), csrfCookieName);
    if (!existingCsrfCookieToken) return csrfResponse;

    // Keep the double-submit token stable for cached SDK clients. The SDK handler
    // above still enforces request-host authorization and refreshes cookie expiry.
    const responseHeaders = new Headers(csrfResponse.headers);
    const setCookieHeader = responseHeaders.get('set-cookie');
    if (setCookieHeader) {
        responseHeaders.set(
            'set-cookie',
            setCookieHeader.replace(
                /^[^=]+=[^;]*/,
                `${csrfCookieName}=${encodeURIComponent(existingCsrfCookieToken)}`
            )
        );
    }
    return new Response(JSON.stringify({ csrfToken: existingCsrfCookieToken }), {
        status: csrfResponse.status,
        headers: responseHeaders,
    });
};
