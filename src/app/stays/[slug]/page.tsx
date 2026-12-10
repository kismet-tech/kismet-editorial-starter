import { permanentRedirect } from 'next/navigation';

type Props = { params: Promise<{ slug: string }> };

export default async function StayDetailPage({ params }: Props) {
    permanentRedirect(`/properties/${(await params).slug}`);
}
