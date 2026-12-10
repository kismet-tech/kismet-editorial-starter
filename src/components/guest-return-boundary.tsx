'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

// Provider redirects arrive as fresh documents. Keep global guest tools and
// third-party scripts out of those documents while the proof is exchanged.
export function GuestReturnBoundary({ children }: { children: ReactNode }) {
    const pathname = usePathname()?.replace(/\/$/, '');
    if (!pathname || pathname === '/account/google-return' || pathname === '/account/passkey-return') {
        return null;
    }
    return children;
}
