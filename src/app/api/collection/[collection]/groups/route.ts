/** Phase 3B Elements group adapter: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { NextResponse } from 'next/server';
import { getManager, listBookableProductGroups } from '@/lib/kismet/data';

type CollectionGroupsRouteProps = {
    readonly params: Promise<{ collection: string }>;
};

export async function GET(_request: Request, { params }: CollectionGroupsRouteProps) {
    const [{ collection }, manager, bookableProductGroups] = await Promise.all([
        params,
        getManager(),
        listBookableProductGroups(),
    ]);
    if (collection !== manager.slug) {
        return NextResponse.json({ error: 'collection_not_found' }, { status: 404 });
    }

    return NextResponse.json({ groups: bookableProductGroups });
}
