/**
 * Every setting this site reads, validated once when Next loads next.config.ts
 * (KIS-18849). A missing or wrong setting fails `next build` / `next dev` at
 * once with one numbered problem per setting: what, why it is required in this
 * deploy, and the exact fix. The list lives in the SDK (`@kismet-tech/sdk/env`,
 * KIS-18848) and validates through `@t3-oss/env-nextjs`, like kismet.travel.
 * SKIP_ENV_VALIDATION=1 skips the check (the SDK options own that switch).
 */
import { siteEnvSettings } from './site-env-settings.mjs';
import { createEnv } from '@t3-oss/env-nextjs';
import { kismetCreateEnvOptions } from '@kismet-tech/sdk/env';

/** The settings as code reads them; names match KISMET_ENV_SETTINGS (KIS-18849). */
export interface KismetSiteEnv {
    readonly KISMET_GOOGLE_SIGN_IN_ENABLED?: 'true' | 'false';
    readonly KISMET_PARTNER_PASSKEY_ENABLED?: 'true' | 'false';
    readonly KISMET_TEST_PASSKEY_HOSTED_ORIGIN?: string;
    readonly KISMET_DATA_MODE?: 'test' | 'live';
    readonly KISMET_SECRET_KEY?: string;
    readonly NEXT_PUBLIC_KISMET_PUBLISHABLE_KEY?: string;
    readonly NEXT_PUBLIC_SITE_URL?: string;
    readonly KISMET_ENVIRONMENT?: 'production' | 'staging' | 'development' | 'preview' | 'local';
    readonly KISMET_API_BASE_URL?: string;
    readonly KISMET_COLLECTION?: string;
    readonly KISMET_GUEST_SESSION_SECRET?: string;
    readonly KISMET_BOOKING_MODE?: 'TEST' | 'LIVE';
    readonly KISMET_HIDE_SAMPLE_DATA_NOTICE?: 'true' | 'false';
    readonly KISMET_ALLOWED_DEV_ORIGINS?: string;
    readonly NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?: string;
    readonly NEXT_PUBLIC_KISMET_BASEMAP_URL?: string;
}

// The SDK's shape is a generic zod record, so the named view above keeps typos out of site code.
process.env.KISMET_DATA_MODE ??= 'test';
process.env.NEXT_PUBLIC_SITE_URL ??= process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : 'http://localhost:3000';
export const env = createEnv(
    kismetCreateEnvOptions({ settings: siteEnvSettings })
) as KismetSiteEnv;
