import 'server-only';
// /next, not /server or the root: this code runs in Edge routes; /server loads node:crypto and the root loads fs/path + React.
import {
    parseKismetDataMode,
    resolveKismetApiBaseUrl,
    type KismetDataMode,
} from '@kismet-tech/sdk/next';
// Settings come validated from src/env.ts; names follow the SDK settings list (KIS-18849).
import { env, type KismetSiteEnv } from '@/env';

export type { KismetDataMode };

export interface KismetDataConfig {
    mode: KismetDataMode;
    apiKey?: string;
    baseUrl?: string;
    collection?: string;
}

export class KismetConfigurationError extends Error {
    readonly code = 'KISMET_CONFIGURATION_ERROR';

    constructor(message: string) {
        super(message);
        this.name = 'KismetConfigurationError';
    }
}

/** A missing key names where keys come from, not only that one is missing. */
export function missingKeyHint(name: keyof KismetSiteEnv): string {
    return name === 'KISMET_SECRET_KEY'
        ? ` It takes a TEST server key (kismet_sk_test_...): see "Get your key" in the README or https://developers.kismet.travel/guides/developer-access/.`
        : '';
}

function required(name: keyof KismetSiteEnv): string {
    const value = env[name]?.trim();
    if (!value) {
        throw new KismetConfigurationError(
            `${name} is required when KISMET_DATA_MODE=live. Live mode never falls back to test data.${missingKeyHint(name)}`
        );
    }
    return value;
}

function optional(name: keyof KismetSiteEnv): string | undefined {
    return env[name]?.trim() || undefined;
}

export function readKismetDataConfig(): KismetDataConfig {
    // The SDK owns the mode list and rejects anything unset or unknown.
    const mode = parseKismetDataMode(env.KISMET_DATA_MODE);

    if (mode === 'test') return { mode };

    return {
        mode,
        apiKey: required('KISMET_SECRET_KEY'),
        // Live mode always uses https://api.ksmt.app/v1; the SDK throws for any other host.
        baseUrl: resolveKismetApiBaseUrl('live', optional('KISMET_API_BASE_URL')),
        // The key already belongs to one collection; set this only to override it.
        collection: optional('KISMET_COLLECTION'),
    };
}

export const kismetDataConfig = readKismetDataConfig();

/** Sample mode shows the notice unless KISMET_HIDE_SAMPLE_DATA_NOTICE=true. Kismet-ubo8ij.9 */
export const showSampleDataNotice =
    kismetDataConfig.mode === 'test' && env.KISMET_HIDE_SAMPLE_DATA_NOTICE !== 'true';

/** The k.js tracker runs only on the real API — never for sample data or a loopback API. */
export const kismetTrackingEnabled =
    kismetDataConfig.mode === 'live' && !isLoopbackUrl(kismetDataConfig.baseUrl);

/**
 * Reserve opens Kismet's checkout drawer on the page only for real collection
 * data on the real API. Sample homes and loopback recipe APIs do not exist on
 * kismet.travel, so those keep the configured-checkout handoff to /checkout.
 */
export const kismetInlineCheckoutEnabled = kismetTrackingEnabled;

/**
 * Which configured-checkout authority answers quotes (KIS-21552): the same
 * expression the /checkout route uses, so the WebMCP journey tools quote the
 * identical authority the checkout page renders from. One source of truth.
 */
export function kismetCheckoutAuthorityMode(): 'fixture' | 'test' | 'live' {
    return env.KISMET_DATA_MODE === 'test'
        ? 'fixture'
        : env.KISMET_BOOKING_MODE === 'TEST'
          ? 'test'
          : 'live';
}

function isLoopbackUrl(url: string | undefined): boolean {
    if (!url) return true;
    try {
        return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname);
    } catch {
        return true;
    }
}
