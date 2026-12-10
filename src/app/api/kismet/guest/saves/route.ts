/** Phase 3B deterministic TEST guest bridge: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { kismetAuth } from '@/lib/kismet/auth';

export const runtime = 'edge';
export const GET = (request: Request) => kismetAuth(request).listSaves(request);
