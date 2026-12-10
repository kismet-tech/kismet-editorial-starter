import 'server-only';

// All from /next: this file runs in Edge routes; /server loads node:crypto and the root loads fs/path + React.
import {
    createKismetGuestAuthNextHandlers,
    createKismetGuestAuthServerClient,
    resolveKismetApiBaseUrl,
} from '@kismet-tech/sdk/next';
import { env, type KismetSiteEnv } from '@/env';
import { KismetConfigurationError, kismetDataConfig, missingKeyHint } from './config';

/** Phase 3B TEST lifecycle: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
export function isKismetRecipeFixtureMode(): boolean {
    const configuredApiBase = env.KISMET_API_BASE_URL;
    const isLocalFixtureApi = Boolean(
        configuredApiBase &&
        (() => {
            try {
                const apiHostname = new URL(configuredApiBase).hostname.replace(/^\[|\]$/g, '');
                return (
                    apiHostname === 'localhost' ||
                    apiHostname === '::1' ||
                    /^127(?:\.\d{1,3}){3}$/.test(apiHostname)
                );
            } catch {
                return false;
            }
        })()
    );
    return (
        process.env.NODE_ENV !== 'production' &&
        env.KISMET_BOOKING_MODE === 'TEST' &&
        env.KISMET_SECRET_KEY?.startsWith('kismet_sk_test_') === true &&
        isLocalFixtureApi
    );
}

function required(name: keyof KismetSiteEnv): string {
    const value = env[name]?.trim();
    if (!value) {
        throw new KismetConfigurationError(
            `${name} is required for Kismet guest authentication.${missingKeyHint(name)}`
        );
    }
    return value;
}

/**
 * Lazy server-only construction keeps credentials out of builds and browser
 * bundles. The collection's authorized domains remain the origin authority.
 */
export function isGoogleSignInEnabled() {
    return env.KISMET_GOOGLE_SIGN_IN_ENABLED === 'true';
}

// The ceremony origin and the registered partner origin are two separate hosts.
function partnerPasskeyPreview() {
    const partnerOrigin = env.NEXT_PUBLIC_SITE_URL;
    const hostedOrigin = env.KISMET_TEST_PASSKEY_HOSTED_ORIGIN;
    if (
        process.env.VERCEL_ENV !== 'preview' ||
        env.KISMET_PARTNER_PASSKEY_ENABLED !== 'true' ||
        env.KISMET_DATA_MODE !== 'test' ||
        !env.KISMET_API_BASE_URL ||
        !env.KISMET_SECRET_KEY?.startsWith('kismet_sk_test_') ||
        !env.KISMET_GUEST_SESSION_SECRET ||
        !partnerOrigin ||
        !hostedOrigin
    )
        return;
    try {
        const api = new URL(env.KISMET_API_BASE_URL);
        const hosted = new URL(hostedOrigin),
            partner = new URL(partnerOrigin);
        if (
            api.protocol !== 'https:' ||
            api.hostname === 'api.ksmt.app' ||
            api.username ||
            api.password ||
            api.search ||
            api.hash ||
            partner.protocol !== 'https:' ||
            partner.origin !== partnerOrigin ||
            hosted.protocol !== 'https:' ||
            hosted.origin !== hostedOrigin ||
            hosted.hostname !== 'passkey-158-test.kismet.travel' ||
            hosted.origin === partner.origin
        )
            return;
        return {
            partnerOrigin,
            ceremonyUrl: hostedOrigin + '/guest/passkey',
            returnPath: '/account/passkey-return',
        };
    } catch {
        return;
    }
}

export function isPartnerPasskeyPreviewEnabled() {
    const preview = partnerPasskeyPreview();
    if (!preview) return false;
    const handlers = kismetAuth(new Request(preview.partnerOrigin));
    return (
        'passkeyStart' in handlers &&
        typeof handlers.passkeyStart === 'function' &&
        'passkeyComplete' in handlers &&
        typeof handlers.passkeyComplete === 'function'
    );
}

export async function partnerPasskeyRoute(
    request: Request,
    action: 'passkeyStart' | 'passkeyComplete'
) {
    const preview = partnerPasskeyPreview();
    if (!preview || new URL(request.url).origin !== preview.partnerOrigin)
        return new Response(null, { status: 404 });
    const handlers = kismetAuth(request) as ReturnType<typeof kismetAuth> &
        Partial<Record<typeof action, (request: Request) => Promise<Response>>>;
    if (!handlers[action]) return new Response(null, { status: 503 });
    return handlers[action](request);
}

export function kismetAuth(request: Request) {
    const requestOrigin = new URL(request.url).origin;
    const recipeFixtureMode = isKismetRecipeFixtureMode();
    const origin = recipeFixtureMode
        ? (request.headers.get('origin') ?? requestOrigin)
        : required('NEXT_PUBLIC_SITE_URL');
    const sessionSecret = recipeFixtureMode
        ? 'kismet-recipe-fixture-session-secret-v1'
        : required('KISMET_GUEST_SESSION_SECRET');
    return createKismetGuestAuthNextHandlers({
        client: createKismetGuestAuthServerClient({
            serverKey: required('KISMET_SECRET_KEY'),
            baseUrl: resolveKismetApiBaseUrl(
                kismetDataConfig.mode === 'live' ? 'live' : 'test',
                env.KISMET_API_BASE_URL
            ),
            origin,
        }),
        ...{ passkeyPreview: partnerPasskeyPreview() },
        ...(isGoogleSignInEnabled() ? { googleReturnPath: '/account/google-return' } : {}),
        sessionSecret,
        allowedOrigins: recipeFixtureMode ? [...new Set([origin, requestOrigin])] : [origin],
        now: recipeFixtureMode ? () => new Date('2026-09-19T12:00:00.000Z') : undefined,
        production: process.env.NODE_ENV === 'production',
    });
}

export function isKismetGuestAuthConfigured(): boolean {
    return (
        isKismetRecipeFixtureMode() ||
        Boolean(
            env.NEXT_PUBLIC_SITE_URL?.trim() &&
            env.KISMET_SECRET_KEY?.trim() &&
            env.KISMET_GUEST_SESSION_SECRET?.trim()
        )
    );
}

export function isKismetSandboxBookingConfigured(): boolean {
    return env.KISMET_BOOKING_MODE === 'TEST' && isKismetGuestAuthConfigured();
}
