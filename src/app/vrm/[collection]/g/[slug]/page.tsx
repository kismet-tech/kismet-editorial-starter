/** Phase 3B canonical group alias: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { permanentRedirect } from 'next/navigation';

type CanonicalGroupAliasProps = {
    readonly params: Promise<{ collection: string; slug: string }>;
};

export default async function CanonicalGroupAliasPage({ params }: CanonicalGroupAliasProps) {
    const { slug } = await params;
    permanentRedirect(`/groups/${encodeURIComponent(slug)}`);
}
