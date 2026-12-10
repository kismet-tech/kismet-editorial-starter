/** Phase 3B data authority: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import 'server-only';

import {
    createKismetFixtureClient,
    createKismetFixtureRequestHandler,
    KISMET_CANONICAL_FIXTURE_DATA,
} from '@kismet-tech/sdk/testing';

// The SDK owns the sample collection; read its slug instead of repeating it. Kismet-ubo8ij.14
const canonicalCollectionSlug = KISMET_CANONICAL_FIXTURE_DATA.collection.slug;
const allowedFixtureOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];

let fixtureClientPromise: ReturnType<typeof createFixtureClient> | undefined;

async function createFixtureClient() {
    const fixtureRuntime = await createKismetFixtureRequestHandler({
        dataMode: 'test',
        allowedOrigins: allowedFixtureOrigins,
        getCurrentCsrfToken: () => undefined,
    });

    return createKismetFixtureClient({
        fixtureRuntime,
        collection: canonicalCollectionSlug,
    });
}

export function getFixtureClient() {
    fixtureClientPromise ??= createFixtureClient();
    return fixtureClientPromise;
}
