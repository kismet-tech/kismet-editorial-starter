'use client';

/**
 * Runtime the checkout drawer needs on a Next.js site (see src/lib/kismet/checkout-drawer.ts):
 * its lazy bundle is a UMD build that reads window.React and window.ReactDOM (with
 * createRoot), so this shares the app's React instead of loading a second copy.
 * Rendered only when the inline drawer is enabled (live data on the real Kismet API).
 */
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
import { createContext, useContext, type ReactNode } from 'react';

// Not intersected with Window: Elements declares its own global window.Kismet type.
type WindowWithCheckoutDrawerGlobals = {
    React?: typeof React;
    ReactDOM?: typeof ReactDOM & typeof ReactDOMClient;
};

if (typeof window !== 'undefined') {
    const drawerWindow = window as unknown as WindowWithCheckoutDrawerGlobals;
    drawerWindow.React ??= React;
    drawerWindow.ReactDOM ??= { ...ReactDOM, ...ReactDOMClient };
}

const InlineCheckoutContext = createContext(false);

/** True when Reserve should open the inline checkout drawer rather than navigate to /checkout. */
export function useInlineCheckoutEnabled(): boolean {
    return useContext(InlineCheckoutContext);
}

export function InlineCheckoutProvider({
    enabled,
    children,
}: {
    readonly enabled: boolean;
    readonly children: ReactNode;
}) {
    return (
        <InlineCheckoutContext.Provider value={enabled}>{children}</InlineCheckoutContext.Provider>
    );
}
