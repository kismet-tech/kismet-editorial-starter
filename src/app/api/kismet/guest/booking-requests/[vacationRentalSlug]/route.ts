/** Phase 3B deterministic TEST booking bridge: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetAuth } from '@/lib/kismet/auth';

type RouteContext = {
    readonly params: Promise<{ readonly vacationRentalSlug: string }>;
};

export const runtime = 'edge';
export const POST = async (request: Request, context: RouteContext) =>
    kismetAuth(request).bookingRequest(request, (await context.params).vacationRentalSlug);
