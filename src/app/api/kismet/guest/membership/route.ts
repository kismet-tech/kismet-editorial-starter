import { kismetAuth } from '@/lib/kismet/auth';

export const runtime = 'edge';
export const GET = (request: Request) => kismetAuth(request).membership(request);
export const POST = (request: Request) => kismetAuth(request).membershipJoin(request);
