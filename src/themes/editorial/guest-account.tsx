'use client';
import { useState, type ComponentProps } from 'react';
import { GuestAccountDrawer } from '@kismet-tech/fixtures';
type Drawer = ComponentProps<typeof GuestAccountDrawer>;
type AccountProps = Omit<Drawer, 'account' | 'open' | 'onClose'> & {
    account: Drawer['account'] | null;
    onSignIn: () => void;
    signInLabel?: string;
};

export function GuestAccount({
    account,
    onSignIn,
    signInLabel = 'Sign in',
    ...drawer
}: AccountProps) {
    const [open, setOpen] = useState(false);
    if (!account)
        return (
            <button type="button" onClick={onSignIn}>
                {signInLabel}
            </button>
        );
    return (
        <>
            <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
                Guest account
            </button>
            <GuestAccountDrawer
                {...drawer}
                account={account}
                open={open}
                onClose={() => setOpen(false)}
                onSignOut={() => {
                    setOpen(false);
                    drawer.onSignOut();
                }}
            />
        </>
    );
}
