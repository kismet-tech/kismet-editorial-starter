/** Legacy route retained for existing links. Reference: Kismet-SDK/thoughts/ledgers/LEDGER-kismet-recipe-conformance.md. */
import { permanentRedirect } from 'next/navigation';
export default async function LegacyGuideDetailPage({
    params,
}: {
    readonly params: Promise<{ slug: string }>;
}) {
    permanentRedirect(`/blog/${(await params).slug}`);
}
