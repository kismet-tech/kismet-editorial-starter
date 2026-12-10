import { kismetAuth, isGoogleSignInEnabled } from '@/lib/kismet/auth';
export const runtime = 'edge';
export const POST = (request: Request) =>
    isGoogleSignInEnabled()
        ? kismetAuth(request).googleComplete(request)
        : new Response(null, { status: 404 });
