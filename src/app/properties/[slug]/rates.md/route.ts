import { getPublishedVacationRental } from "@/lib/kismet/data";
import { publishedNights } from "@/lib/published-nights";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const home = await getPublishedVacationRental(slug);
  if (!home) return new Response(null, { status: 404 });
  const nights = await publishedNights(slug).catch(() => null);
  const headers = { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "private, no-store" };
  if (!nights?.length) return new Response("Dated rates are unavailable.", { status: 503, headers });
  return new Response([
    "# " + home.name + " — nightly availability",
    "Indicative nightly prices before taxes and fees. The final quote confirms the total.",
    "Date | Availability | Nightly rate", "--- | --- | ---",
    ...nights.map(day => [day.date, day.availability, day.nightlyRate].join(" | ")),
  ].join("\n"), { headers });
}
