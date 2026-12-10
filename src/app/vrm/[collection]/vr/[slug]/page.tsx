/** Phase 3B canonical property alias: Kismet-SDK/docs/evaluation/kismet-page-complete-fixtures-plan.md. */
import { permanentRedirect } from 'next/navigation';

type CanonicalPropertyAliasProps = {
    readonly params: Promise<{ collection: string; slug: string }>;
};

export default async function CanonicalPropertyAliasPage({ params }: CanonicalPropertyAliasProps) {
    const { slug } = await params;
    permanentRedirect(`/properties/${encodeURIComponent(slug)}`);
}
