/** Phase 3B deterministic TEST guest bridge: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetAuth } from '@/lib/kismet/auth';

type RouteContext = {
    readonly params: Promise<{ readonly vacationRentalSlug: string }>;
};

export const runtime = 'edge';
export const PUT = async (request: Request, context: RouteContext) =>
    kismetAuth(request).save(request, (await context.params).vacationRentalSlug);
export const DELETE = async (request: Request, context: RouteContext) =>
    kismetAuth(request).unsave(request, (await context.params).vacationRentalSlug);
