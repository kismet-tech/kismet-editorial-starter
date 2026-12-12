import { getDataClient } from "@/lib/kismet/data";

export async function publishedNights(slug: string) {
  const api = await getDataClient();
  const calendar = await api.vacationRental.calendar.get(slug, { view: "published" });
  return calendar.data.map(day => {
    const price = day.nightlyRate;
    const rate = price ? new Intl.NumberFormat("en", { style: "currency", currency: price.currency }).format(price.amountMinor / 100) : "Price unavailable";
    return { date: day.date, availability: day.available ? "Available" : "Unavailable", nightlyRate: day.available ? rate : "—" };
  });
}
