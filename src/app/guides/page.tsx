/** Legacy route retained for existing links. Reference: Kismet-SDK/thoughts/ledgers/LEDGER-kismet-recipe-conformance.md. */
import { permanentRedirect } from 'next/navigation';
export default function LegacyGuidesPage() {
    permanentRedirect('/blog');
}
