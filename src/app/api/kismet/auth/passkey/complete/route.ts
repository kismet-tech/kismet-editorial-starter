import { partnerPasskeyRoute } from '@/lib/kismet/auth';
export const runtime = 'edge';
export const POST = (request: Request) => partnerPasskeyRoute(request, 'passkeyComplete');
