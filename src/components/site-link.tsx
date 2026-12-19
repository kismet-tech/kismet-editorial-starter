import NextLink from "next/link";
import type { ComponentProps } from "react";

// Route rendering can read the catalog. Only start it when the guest navigates.
// Keep this prop last so a caller's spread cannot turn prefetch back on.
export default function SiteLink(props: ComponentProps<typeof NextLink>) {
  return <NextLink {...props} prefetch={false} />;
}
