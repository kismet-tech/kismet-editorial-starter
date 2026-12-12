import { defineSiteEnv } from '@kismet-tech/sdk/env';

const optionalFlag = (name, purpose) => ({
    name,
    purpose,
    scope: 'server',
    secret: false,
    requiredWhen: 'never',
    example: 'false',
    allowedValues: ['true', 'false'],
    fix: 'Set ' + name + ' to true or false.',
});
export const siteEnvSettings = defineSiteEnv([
    {
        name: 'KISMET_LINE_OFFERS',
        scope: 'server',
        secret: false,
        requiredWhen: 'never',
        example: '{}',
        purpose: 'Map each collection and published Group ID to its booking-discount perk ID.',
        fix: 'Set a JSON object keyed by collection slug and Group ID or leave the setting empty.',
    },
    optionalFlag(
        'KISMET_GOOGLE_SIGN_IN_ENABLED',
        'Enable hosted Google sign-in on a registered partner origin.'
    ),
    optionalFlag(
        'KISMET_PARTNER_PASSKEY_ENABLED',
        'Enable partner passkeys on a registered TEST Preview with a compatible SDK.'
    ),
    {
        name: 'KISMET_TEST_PASSKEY_HOSTED_ORIGIN',
        scope: 'server',
        secret: false,
        requiredWhen: 'never',
        example: '',
        purpose: 'Exact HTTPS origin of the isolated Kismet TEST passkey ceremony.',
        fix: 'Use the registered TEST ceremony origin.',
    },
]);
