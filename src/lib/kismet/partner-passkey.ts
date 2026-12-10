import { createKismetGuestAuthBrowserClient } from '@kismet-tech/sdk/react';

type PasskeyClient = {
    startPasskey(input: { intent: 'sign-in' | 'enroll' }): Promise<{ authorizationUrl: string }>;
    completePasskey(input: { code: string; state: string }): Promise<{ signedIn: boolean }>;
};

// Older SDK pins can still render email and hosted Google.
function passkeyClient() {
    const auth = createKismetGuestAuthBrowserClient();
    const candidate: Partial<PasskeyClient> = auth as typeof auth & Partial<PasskeyClient>;
    if (
        typeof candidate.startPasskey !== 'function' ||
        typeof candidate.completePasskey !== 'function'
    )
        throw new Error('Passkeys are unavailable.');
    return candidate as PasskeyClient;
}
export async function startPartnerPasskey(intent: 'sign-in' | 'enroll') {
    const { authorizationUrl } = await passkeyClient().startPasskey({ intent });
    window.location.assign(authorizationUrl);
}
export async function completePartnerPasskey(code: string, state: string) {
    const result = await passkeyClient().completePasskey({ code, state });
    if (!result.signedIn || !(await createKismetGuestAuthBrowserClient().session()).signedIn)
        throw new Error('Session unavailable.');
}
