# Kismet: Muse connector brief

Read this file first. It is the contract for connecting Muse to Kismet and using it well.

Brief version: 2026-09-19. Canonical URL: https://mcp.kismet.travel/connectors/muse.md

## What this service is

Kismet is direct booking for professionally managed vacation rentals. One connector reaches many independent property managers (Kismet calls each manager's inventory a collection): cabins, beach houses, condos, lodges and villas, with live dated prices, full details, photos, policies and guest reviews.

A user asks Muse to find a place to stay, compare options, check a price for real dates, then open a booking link. The connector does not take payment and never sees card details. The property manager is the merchant. Checkout happens on the page the booking link opens, with the user's approval.

## Connection details

| Item | Value |
|---|---|
| Product | Kismet |
| Website | https://kismet.travel |
| Privacy | https://kismet.travel/privacy |
| Terms | https://kismet.travel/terms |
| Support | https://kismet.travel/support |
| MCP endpoint | https://mcp.kismet.travel/mcp/muse |
| Transport | MCP Streamable HTTP. JSON-RPC 2.0 over HTTPS POST |
| Responses | Always one JSON object, `Content-Type: application/json`. The server never streams |
| Protocol version | `2025-03-26`. If your SDK proposes a newer version in `initialize`, the server answers `2025-03-26`. That is normal negotiation: continue with the version the server returned |
| Auth | None. Do not ask the user for a key, a token or a login. Do not invent one |
| Session | `initialize` returns an `Mcp-Session-Id` response header. Send it back on every later call |

About the endpoint path: the `/muse` suffix is a label. It tells Kismet that a call came from a Muse connector, for Kismet's own reporting. The server and the tools are the same ones every Kismet connector uses. Use the endpoint exactly as written above.

### Transport notes for a client you write yourself

1. Send `POST` with `Content-Type: application/json` and `Accept: application/json, text/event-stream`. A JSON-only `Accept` also works. No `Origin` header is required.
2. `GET` on the endpoint returns **405**. That is by design and means the host is up. Do not open a long-lived event stream and do not wait for server-sent events. Each POST gets one JSON reply.
3. `DELETE` returns 200. Sessions need no teardown.
4. Keep the `Mcp-Session-Id` from `initialize` for the whole conversation. A saved shortlist belongs to that session id, and a new id starts an empty one.
5. Use a request timeout of about 30 seconds. A network-wide search fans out to many collections and can take several seconds.

Copy-paste `initialize`:

```bash
curl -sS -m 30 -D - -X POST 'https://mcp.kismet.travel/mcp/muse' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"muse","version":"1.0.0"}}}'
```

Then call a tool, sending the session id from the response header above. The dates below are placeholders: always use future dates.

```bash
curl -sS -m 30 -X POST 'https://mcp.kismet.travel/mcp/muse' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Mcp-Session-Id: <id from initialize>' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"search_bookables","arguments":{"region":["Oregon"],"guests":4,"dateWindows":[{"checkIn":"2026-11-10","checkOut":"2026-11-14"}],"maxProperties":5}}}'
```

Every tool result has two parts. `content[0].text` is a readable summary. `structuredContent` is the same result as JSON, with more fields. Read both.

## The three calls that matter

### 1. Search: `search_bookables`

Finds stays across the whole network, or inside chosen collections.

- Party: `guests` (party size), `sleeps` (minimum sleeping capacity), `bedrooms` (minimum), `petsRequired` (true for pet-friendly only), `budgetMaxPerNight` (major currency units).
- Place, pick one mode:
  - Named state or town: `region` (for example `["Oregon"]`) or `locality` (for example `["Manzanita"]`). Both are arrays.
  - A coastline, a mountain range, a lake shore or several towns: a bounding box with `swLat`, `swLng`, `neLat`, `neLng`. The Oregon coast is roughly sw 42.0, -124.8 and ne 46.3, -123.5.
  - A landmark or address: `nearLat`, `nearLng`, with `nearRadius` (default 25) and `nearUnit` (`miles` or `kilometers`).
- Dates: `dateWindows`, an array of up to 5 `{ "checkIn": "YYYY-MM-DD", "checkOut": "YYYY-MM-DD" }`. One search can price several windows at once, which is how to compare weekends for a flexible user.
- Without `dateWindows` the search is in browse mode and returns a nightly "from" price only. Never discuss or compare cost from browse-mode prices.
- Soft signals that re-rank but never exclude: `persona` (for example `pet_owners`, `romantic`, `young_family`, `hiking`) and `feature` (for example `hot_tub`, `beachfront`, `quiet_peaceful`). Do not tell the user a soft signal was a filter.
- Scope: omit `collections` to search every manager. Pass one or more collection ids (from `list_collections`, or the `collectionSlug` on a result) to narrow.
- Paging and order: `maxProperties` (default 20), `offset`, `sort` (`relevance`, `price_asc`, `price_desc`, `beds_desc`, `name_asc`).

Each result carries a `slug` and, on network-wide searches, a `collectionSlug`. Reuse both exactly as returned. Never invent a slug.

### 2. Details and the dated total: `get_bookable_detail`

- Arguments: `propertySlug` (required), `collections` (pass the result's `collectionSlug` as a one-item array), `checkIn` and `checkOut` for pricing.
- Returns the description, layout, amenities, policies (minimum and maximum stay, minimum guest age, pets, quiet hours), booking and house terms (cancellation, payment schedule, pet fees), recent reviews, and a dated price.
- The pricing line states the nightly figure, the total for the stay and whether estimated taxes are included. `structuredContent.property.pricing` has the same numbers plus `feeBreakdown` and `taxFeeNotes`.
- Photos: `structuredContent.property.heroImageUrl` and `structuredContent.property.gallery` (each item has `url` and `alt`). Use these if you show images.

### 3. The booking link: `get_booking_link`

- Arguments: `propertySlug` (required), `collections` (the property's collection id), `checkIn`, `checkOut`, `guests`.
- Returns `structuredContent.bookingUrl`, and the same link as Markdown in the text.
- When dates are given the server validates them against availability and the property's booking rules. If the stay is not bookable the result has `datesRejected: true`, a `rejectionReason`, and up to three `alternateDateWindows` of the same length. `bookingUrl` is then the undated property page.

What this call does, stated plainly: it **records a link token** on Kismet (which property, which dates, which session) so a resulting booking can be credited correctly, and it returns a URL. It does **not** reserve, hold, charge or purchase anything. Because it records that token, the tool is annotated as a write rather than read-only, so Muse may ask the user before calling it. That is expected.

What opening the link does: `bookingUrl` is usually a link on `kismet.travel`. Opening it may redirect **once**, from `kismet.travel` to the website of the property manager named on the listing, with the dates carried through. That redirect is expected: Kismet records the click, then hands the guest to the manager's own booking page for that property. For some properties `bookingUrl` points at the manager's booking page directly and there is no redirect.

## Other tools you may use

- `get_bookable_reviews`: `propertySlug`, `collections`, optional `persona` (`family`, `couples`, `solo`), `season` (`winter`, `spring`, `summer`, `fall`), `sort`, `limit` (max 20).
- `list_collections`: the index of managers, with regions and property counts. Optional `query`, `region`, `limit`.
- `get_collection_content`: `section` of `about` or `reviews` for one collection.
- `shortlist_bookable` and `get_shortlist`: a working list of finalists for this session. It works signed out. After saving, read the list back with `get_shortlist` before telling the user it will be there later.
- `use_guest_token`: only when the user pastes a Kismet link that carries trip context. Load it, summarize what loaded, and never display the token.

## Tools that do not fit Muse

- `sign_in`: do not call it. It starts an OAuth sign-in that needs a person to complete a browser round trip, which a connector session cannot do. Anonymous calls to it return HTTP 401. Everything in this brief works signed out.
- `get_guest_profile`: it only reports an anonymous state when nobody is signed in. Skip it.
- `build_bookable_carousel` and `discover_collections`: these render interactive widgets for hosts that have a widget runtime. Muse has no widget runtime, so suggestions to show a carousel, in a tool description or a tool result, do not apply here. Present results as text, with photos from `get_bookable_detail` if you show images.

## Conventions

- Dates are `YYYY-MM-DD`. `checkOut` is the departure day. Every date in this brief is a placeholder: always use future dates.
- Money is in major units with a `currency` code: `181.34` and `USD` means $181.34. Say the currency.
- A per-night figure is not a price for the stay. Get the dated total from `get_bookable_detail` before any cost comparison or recommendation.
- Say "including estimated taxes" when the server says so. An estimate is not an invoice. The manager's checkout page shows the final price.
- Coverage is whatever the live server returns. Do not quote property or collection counts from memory.

## Rules

1. **Quote only what the server returned.** Never invent availability, rates, fees, policies or reviews. If a tool did not return it, you do not know it.
2. **Check the rules before the link.** From `get_bookable_detail`, check minimum stay and minimum booking age against the user's trip. If the window is too short, say the minimum, offer the nearest compliant window and reprice it. Volunteer the payment schedule when the trip is near, and the cancellation cutoff when the user is deciding.
3. **Count the fees that change the math.** Pet fees are usually per pet, per stay. For a trip with a pet, fold the fee into the total before comparing properties.
4. **Rejected dates: offer the returned alternates exactly as returned.** If none came back, offer the property page from the same response or search again with compliant `dateWindows`. Never guess that nearby dates are probably open.
5. **Only tool-minted links.** Give the user the `bookingUrl` exactly as returned. Never build, edit, shorten or reuse a booking URL from memory. Show it as a link labelled with the property name and dates, with the dated total beside it.
6. **The manager is the merchant.** The user books with the property manager named on the listing, on the manager's terms. Kismet connects the two. Attribute a manager's savings claims to the manager.
7. **No card details in chat.** Never ask for or accept card numbers, security codes, passwords or ID numbers in the conversation. Payment happens only on the page the booking link opens, with the user's approval.
8. **Open the returned link and nothing else.** To continue a booking, open `bookingUrl`. Do not search the web for the property, substitute another site or follow a different link to the same listing.
9. **Right-size the picks.** `sleeps` is a floor, not a target: a couple wants one or two bedrooms unless they asked for space. A one-bedroom that sleeps seven means sofa beds, so say so. Present two to four good fits, not the raw list.
10. **Judge fit from evidence.** For "will this suit us" questions, filter reviews by `persona`, then `season`. If a filtered call returns no review texts, retry without the filter before concluding anything, and say that you did. Report a negative the user asks about. Policies and reviews outrank marketing copy.
11. **If a tool errors, say so.** Some collections do not offer every tool and answer with a plain "not offered" note. Relay it. Do not fill the gap with invented inventory.

## Recipes

The dates in these recipes are placeholders. Always use future dates.

### A. "A dog-friendly cabin near Mt. Hood for four, November 10 to 14"

1. `search_bookables` with `{"region":["Oregon"],"locality":["Rhododendron","Government Camp","Welches"],"guests":4,"petsRequired":true,"dateWindows":[{"checkIn":"2026-11-10","checkOut":"2026-11-14"}],"maxProperties":8}`. If towns are unknown, use a bounding box or `nearLat` and `nearLng` for the mountain instead of guessing names.
2. Pick two to four that fit the party. For each, `get_bookable_detail` with the slug, its `collectionSlug` and the dates. Read the dated total, the pet fee and the minimum stay.
3. Present each pick with its all-in number (dated total plus pet fee), one reason it fits and one honest caveat.
4. When the user chooses, `get_booking_link` with the slug, collection, dates and guests. Give the link with the property name, the dates and the total.

### B. "We are flexible: which October weekend is cheapest on the Oregon coast?"

1. One `search_bookables` call with the coast bounding box and up to five weekend `dateWindows`.
2. Compare per-window prices for the same property and point out meaningful swings.
3. Confirm the winner's dated total with `get_bookable_detail` before recommending it.

### C. "Is it quiet, and good for a couple in the fall?"

1. `get_bookable_reviews` with `persona: "couples"`, then `season: "fall"`.
2. If the filtered call returns no texts, call again unfiltered and say so.
3. Answer with what those guests said about noise, neighbors, beds and the host. Give one verdict line and one caveat.

### D. The dates were rejected

1. `get_booking_link` returned `datesRejected: true`.
2. Tell the user the `rejectionReason` and offer the `alternateDateWindows` exactly as returned.
3. Reprice the window they choose with `get_bookable_detail`, then request a new link.
