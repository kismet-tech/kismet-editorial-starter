/** Phase 3B deterministic TEST auth bridge: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetAuth } from '@/lib/kismet/auth';

export const runtime = 'edge';
export const POST = (request: Request) => kismetAuth(request).challenge(request);
