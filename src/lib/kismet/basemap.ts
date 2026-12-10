/**
 * Kismet's own map tiles (kismet-elements lane #117, KIS-23493; lane #145):
 * the property page's Location map draws them with MapLibre from the basemap
 * kit, so no Google key or Google script reaches the page.
 *
 * NEXT_PUBLIC_KISMET_BASEMAP_URL (on the SDK settings list) is the one place a
 * site chooses its kit: Fixtures' results map reads it directly, and this value
 * hands the same address to the Location map. Unset, the Location map keeps
 * Kismet's kit on maps.kismet.travel.
 */
export const KISMET_BASEMAP_URL =
    process.env.NEXT_PUBLIC_KISMET_BASEMAP_URL?.trim() || 'https://maps.kismet.travel/v1';
