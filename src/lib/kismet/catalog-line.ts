import type { BookableProductGroup } from '@kismet-tech/sdk/server';
export function isDestination(group: BookableProductGroup & {line?:{type:string}}) {
    return group.line?.type === 'DESTINATION';
}
