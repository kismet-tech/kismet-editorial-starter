import { headers } from "next/headers";
import { detectBot } from "@kismet-tech/edge-events";
import { publishedNights } from "@/lib/published-nights";

export async function ReaderCalendar({ slug, ratesHref }: { slug: string; ratesHref: string }) {
  const { botCategory } = detectBot((await headers()).get("user-agent") || "");
  if (botCategory !== "citation" && botCategory !== "training") return null;
  const nights = await publishedNights(slug).catch(() => null);
  return (
    <section aria-label="Nightly availability">
      <h2>Nightly availability</h2>
      {nights?.length ? (
        <table>
          <caption>Nightly prices before taxes and fees. The final quote confirms the total.</caption>
          <thead><tr><th>Date</th><th>Availability</th><th>Nightly rate</th></tr></thead>
          <tbody>{nights.map(night => (
            <tr key={night.date}><th scope="row">{night.date}</th><td>{night.availability}</td><td>{night.nightlyRate}</td></tr>
          ))}</tbody>
        </table>
      ) : <p>Nightly availability is currently unavailable.</p>}
      <a href={ratesHref}>Rates in Markdown</a>
    </section>
  );
}
