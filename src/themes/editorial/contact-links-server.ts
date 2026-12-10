// Import only in a server route. Supply the same list of actions as the contact UI.
import {
    createKismetContactButtonHandler,
    type KismetContactButtonHandlerOptions,
} from '@kismet-tech/sdk/server';
import type { ContactLink } from './contact-links';

export function createContactLinksPost(
    links: readonly ContactLink[],
    options: Omit<KismetContactButtonHandlerOptions, 'names'>
) {
    const names = Object.fromEntries(links.map(({ name, type }) => [name, type]));
    if (Object.keys(names).length !== links.length)
        throw new Error('Contact action names must be unique.');
    const handle = createKismetContactButtonHandler({ ...options, names });
    return async (request: Request, context: { params: Promise<{ name: string }> }) =>
        handle(request, (await context.params).name);
}
