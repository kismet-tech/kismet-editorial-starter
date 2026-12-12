# Adapt the Editorial starter

Import **Editorial** from `/theme-import`. Work in the imported `src/themes/editorial` directory. The layouts reproduce the supplied editorial storefront’s visual structure. The brand profile starts empty, with neutral copy and sample photography for preview.

## Build a site from WordPress and a PMS connection

Use this sequence for a coding agent given an operator's WordPress access and scoped PMS credentials.

Use the following brief when starting the agent. Supply access through the approved integrations or secret store.

> Build a staging preview for this operator with the Editorial starter. Read the source WordPress site, connect the authorized PMS catalog through Kismet, apply the copy and token map below, preserve the published editorial paths, and return a verified preview and any connection step an operator must complete.

1. **Read the source site.** Get the site origin from the WordPress admin URL. Read the published homepage, primary and footer navigation, destination guides, journal and their featured media. Start with the public rendered pages and WordPress REST `pages`, `posts` and `media` records. If a read requires authentication, use the authorized session in WordPress or an Application Password over HTTPS from the approved secret store. For a block theme, read its global styles when authorized. Use the rendered page's computed typography, colors and spacing when those are the source of truth. Record the source paths alongside extracted copy and media. [WordPress REST authentication](https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/) · [WordPress pages](https://developer.wordpress.org/rest-api/reference/pages/) · [WordPress global styles](https://developer.wordpress.org/rest-api/reference/global-styles/)
2. **Connect the catalog through Kismet.** Identify the operator’s collection and PMS provider. Use the provider’s approved Kismet integration and its supported secret intake to import the catalog into an authorized TEST collection. From the import, verify listing IDs, groups, media, availability and package coverage for the operator. Use the Developer control plane to obtain or reuse the site’s scoped TEST installation, with the exact preview origin and needed grants. Configure the starter with its Kismet keys through the documented environment settings. For connected reads, the starter uses `KISMET_DATA_MODE=live`. The booking walkthrough requires its TEST installation and `KISMET_BOOKING_MODE=TEST`. The provider credential belongs to the PMS connection and Kismet credentials belong to the starter deployment. [Developer access](https://developers.kismet.travel/guides/developer-access/) · [Starter setup](../../README.md)
3. **Fill and verify the profile.** Apply navigation labels, homepage copy, logos, hero and destinations in `profile.ts`. Place approved owned assets in `public/`. Apply the source palette and typography in `editorial.module.css` using the token table. Keep the hero and in-photo search composition, the destination rail, flat listing cards and full-width property gallery. Use the imported catalog to map each editorial destination to a group. Read the source site's real links and content before assigning destination names or URLs. Compare at desktop and phone widths.
4. **Connect the editorial routes.** Map published WordPress posts, guide parents and guide topics to their public URLs. The existing `/blog` routes are the entry points for the journal. Add any WordPress-backed guide routes to the starter’s site route definitions so navigation, metadata and related homes resolve together. Use a server-owned content adapter or an export projected into safe typed fields. Keep the original slugs, hierarchy, image alt text and links. Render supported content blocks and treat unknown embed blocks as integration work. User interface copy and list metadata come from the authorized brand profile and source content; availability, rates, property facts and policies come from Kismet.
5. **Prove the result.** Compare the source and preview at 1280px and 390px. Check the masthead alignment, hero title above search, rail image crops, listing headings and the property gallery and facts strip. Verify a date pick survives dismissal, a completed range reaches results, List and Map keep the selection, a card opens a drawer, the full listing opens its gallery, and the legacy guide links work. Default to the shared #136a Kismet Pay elements for checkout. Verify in TEST that the #106 Login Fixture hands the same guest session to the Kismet Pay card step. Report WordPress import counts and paths, PMS import counts, the preview URL, and checks with gaps.

Use saved source access to resolve routine choices. If the provider cannot be connected with the available tools or the collection lacks access, finish the editable branded preview with intentional sample data and report the exact connection step that needs an operator. Keep passwords and keys in their scoped secret stores.

## Copy and media

Change these fields in `profile.ts`. Each copy field ships with a neutral preview value. The optional brand fields take operator values.

| Field | Content and edit instructions |
| --- | --- |
| `brand.name` | Wordmark text and account display name. Use the published operator name. Falls back to `copy.siteName`. |
| `brand.logo.src`, `alt`, `width`, `height` | Approved header mark and original pixel dimensions. Use the brand as the accessible image name when the logo stands alone. Omit the fields to render the serif wordmark. |
| `brand.wordmark.prefix`, `emphasis` | Optional text wordmark treatment with an italic second part. Use the approved brand spelling and spacing. |
| `brand.heroSlides[].src`, `alt` | Optional ordered hero photos for the reference's crossfade. A single supplied cover or the neutral sample remains a static frame. |
| `brand.heroImage.src`, `alt` | Approved full-width cover photograph. Put it under `public/` and use a root-relative path. Use empty alt for a decorative cover. The neutral preview uses `sample-hero.jpg`. |
| `brand.destinations[].name`, `region`, `href`, `image` | Ordered cards with destination names, display regions, stable site URLs and approved images. Omit the list to derive cards from SDK group media and add the travel journal card. |
| `copy.siteName` | Neutral wordmark and footer fallback. |
| `copy.navigation.label` | Accessible name for primary navigation and property navigation. |
| `copy.navigation.destinations`, `allDestinations`, `signIn`, `findStay` | Short masthead links for destination browsing, guest sign-in and search. The configured account control supplies its own session-aware trigger label. |
| `copy.home.headline`, `introduction` | One line of editorial lead copy plus an optional summary. The lead sits on the hero image just above the search. |
| `copy.home.destinations`, `guides` | Destination rail heading and the link to published area content. |
| `copy.home.guideTitle`, `guideCategory` | Name and small category for the preview's editorial card. |
| `copy.home.previousDestination`, `nextDestination` | Accessible labels for the rail arrows. |
| `copy.search.destination`, `anywhere`, `guests` | Labels for the destination and party-size fields plus the all-destinations option. |
| `copy.search.arrival`, `departure`, `addDate` | Separate date trigger labels and the empty date value. |
| `copy.search.submit`, `ask`, `askPlaceholder` | Form action, accessible Ask button label and an example natural-language request appropriate to the supported catalog. |
| `copy.search.selectDates`, `clearDates`, `closeDates`, `incompleteDates` | Shared calendar panel heading, actions and pending departure feedback. |
| `copy.results.title`, `viewLabel`, `list`, `map`, `home`, `homes` | Results headline, control label, view labels, and singular and plural count nouns. |
| `copy.footer.explore`, `company`, `about`, `contact`, `journal`, `owners` | Footer group headings and link labels. Map company and contact links to existing pages before publishing. |
| `copy.property.photos`, `guests`, `bedrooms`, `bathrooms`, `backToStays` | Gallery action, fact labels and the return to results. The data and available photo count come from the SDK property. |

Use `theme.tsx` to select components. Edit their individual files as described below. Use `search.tsx` and `destination-rail.tsx` to adjust local interaction layout. The canonical form fields stay `checkIn`, `checkOut`, `group` and `guests`. The completed range controls the URL and results. A provisional arrival belongs to the calendar UI. Use supported shared Fixture options for property cards, map, calendar, gallery, booking, and their state or error copy.

## Customize one component

The developer gallery uses the same photo hero, text wordmark and results map source as the imported theme. Run `npm run gallery:dev` from the starter checkout to try the inputs, read a component’s files, or copy its shadcn install command. The hero takes a photo list, headline, optional introduction and children for search or another action. Its styles are in `photo-hero.module.css`. The wordmark takes a name and optional italic text. Both support rental and hotel presentations.

The importer copies editable React source. Open `header.tsx`, `home.tsx`, `results.tsx`, `property.tsx` or `footer.tsx` to change one layout. Home composes the hero backdrop, search, destination rail and listings. Header and footer share `wordmark.tsx`. The theme registry in `theme.tsx` also accepts a replacement component.

**Change only the results map.** Edit `results-map.tsx` and its scoped stylesheet `results-map.module.css`. Unpriced stays use pointed pips. Supplied rates use price pins. Hover shows the listing photo and facts, and a phone tap opens a compact preview before the full listing sheet. The map renderer shares the results selection through `activeProductSlug`, `onOpenProduct` and `onCloseProduct`. Home, search results, discovery and group results use that file when showing their map. A property's single-location map has its own Fixture. The default implementation forwards props to the public `BookableProductResultsMap`. To change just the map tiles, add a `basemapUrl` prop after `{...props}` with the URL of your compatible Kismet basemap kit. For the complete preview and details flow on another results page, pass `EditorialResultsMap` as the `mapComponent` of `BookableProductResults`. It owns the selected slug and renders the phone preview and listing sheet. A host embedding just the map supplies the visible products and its own `onOpenProduct(slug)` action. A host with a controlled preview also passes `activeProductSlug` and `onCloseProduct`.

For a second results page in this starter, reuse the same editable map and the existing results adapter:

```tsx
import { ProvenancePropertyResults } from '@/components/fixtures/provenance-elements';
import { EditorialResultsMap } from '@/themes/editorial/results-map';

// Inside your page, after loading its published rentals through the SDK:
<ProvenancePropertyResults products={rentals} mapComponent={EditorialResultsMap} />
```

Keep the exported map in a `'use client'` file. A server page can pass that component to the results Fixture. The Fixture supplies the pin selection callback on the client.

For a different map renderer, keep the typed props and replace the returned JSX. Draw pins from the supplied results with usable public coordinates, retain their location precision and provide accessible pin names. Call `onOpenProduct(product.slug)` on selection. The results Fixture supplies the matching homes and opens the same sheet used by the cards. It owns the list, filtering, dates, and navigation. Keep server credentials and PMS reads in the existing server data layer. Open a filtered map, select a pin, switch to List, and check that the same dates and homes persist.

This follows the editable-source approach in shadcn/ui and the separation between search results and map presentation illustrated by Algolia React InstantSearch. Interactive map code lives in a client component, while the page can fetch its catalog on the server. [shadcn/ui](https://ui.shadcn.com/docs) · [Algolia map example](https://www.algolia.com/doc/api-reference/widgets/geo-search/react/) · [Next.js component boundaries](https://nextjs.org/docs/app/getting-started/server-and-client-components)

## Design tokens

Change the first block in `editorial.module.css`. Set the token from the source site's design values when it has that role. The neutral defaults provide a complete runnable preview. The lower declarations map the tokens to the starter’s existing styles and to public Fixture styling variables. Keep theme selectors scoped to the Editorial body class.

| Token | Role |
| --- | --- |
| `--editorial-canvas`, `--editorial-surface` | Warm page background and input, panel and light-button surfaces. |
| `--editorial-ink`, `--editorial-muted`, `--editorial-border` | Primary text, secondary labels and quiet divider rules. |
| `--editorial-accent`, `--editorial-on-accent`, `--editorial-wash` | Primary actions and dark footer, text on those surfaces, and the light Ask button. |
| `--editorial-hero-text`, `--editorial-hero-shade` | Text and bottom gradient treatment on the photo-led home and property. Check contrast on the chosen image. |
| `--editorial-display`, `--editorial-body` | Serif wordmark and display type, and smaller interface text. |
| `--editorial-width`, `--editorial-gutter`, `--editorial-section-gap` | Shared maximum width, gutter and separation between editorial sections. |
| `--editorial-radius` | Small media and action radius. |
| `--editorial-header-height`, `--editorial-hero-height`, `--editorial-property-hero-height` | Masthead, home hero and property hero heights. Read both base and phone overrides. |
| `--editorial-rail-card`, `--editorial-facts-height` | Scroll width of a destination card and the property facts and actions strip height. |

## Sample hero

`sample-hero.jpg` was generated with the built-in ImageGen tool for the neutral preview.

> A photorealistic editorial travel photograph, very wide horizontal landscape crop for a refined vacation-rental storefront. View from a clean windswept grassy bluff above a sweeping Pacific coast cove in late golden daylight, low rolling headlands in the distance, visible deep blue-green sea and delicate white surf, warm light touching the pale ridge, sunlit muted olive grass along the bottom edge. Mostly bright, real earth and water tones, open horizon in the upper third, no dramatic cloud, candid photography with fine texture. No houses, roads, people, signage, logo, border or text. Wide landscape.

### Customize one component

The public props of every gallery install are pinned in `gallery/contract-lock.json`. See `gallery/component-bindings.json` for all reference components and the limits of each binding. A property card uses the SDK's `property-card` behavior, the grid composes the results and card contracts, the map consumes approximate locations and selection callbacks, and the search bar uses the canonical stay query. The hero and wordmark accept local props. Keep the normal guest and Kismet Pay checkout adapters for a bookable site.

Edit one component's source and CSS, then run `node gallery/scripts/contracts.mjs` from the starter root. Start the gallery with `npm run gallery:dev` and use its phone, tablet and desktop screens. Open the downloadable registry item for the exact prop names and versions. The Developer API operations describe the connected host's data requirements. The interactive gallery uses sample inventory.

Set `propertyDrawerAppearance` on `PropertyQuickView` or `CardGrid` from your site’s theme. It accepts `floating` (default, rounded with a desktop inset) or `flush` (square, aligned to the viewport). In the gallery, select **Product drawer style** on Product card, Product grid or Product quick view and click a card. The setting updates an open drawer and carries through to **Open screen**.

Use the gallery's **Preview Pack** selector to compare Vacation Rentals and Hotels. Keep component names and interfaces horizontal. Supply the product category, photos, and copy from the active Pack. `ProductCard` renders that display data. `BookableProductCard` composes it with a selected date window and party, and shows an availability label only when the supplied offer matches both. `RelatedProducts` reuses the same card in a horizontal rail. These installable components accept host projections. The Hotels examples use sample room types and sample rate plans. Connected booking in this starter uses the installed vacation-rental SDK operations.

The published Fixture Registry exposes manifest identity, version and merchant settings through `getFixture`. The lock includes the upstream settings schema and defaults when a Fixture declares them. For example, the results page declares dashboard settings for badges and natural-language search. Its map's pip shape and hover preview are editable component code. Use the public reference's operation fingerprints to check the host data contract, including nested request and response schemas. Run `node gallery/scripts/contracts.mjs --check-published /path/to/openapi.json` against the downloaded Developer API description. Each entry in `contracts.json` is an individual registry install. Copy the command from its component page, run it in the Fixtures starter, and edit the installed files under `src/components/kismet`. The lock includes local input types and the Kismet package exports used by each item. The newsletter and PMS controls are explicitly sample-only. A future Polymer renderer needs a released component manifest before an agent can install these through Polymer.

To check event ownership after changing an interactive component, start `npm run gallery:journey-host` and run `npm run gallery:journey` in a second terminal. This synthetic host renders the installed Fixtures archive on the server, exercises the booking rail and card-grid quick view on desktop and phone, and calls the registered checkout-handoff tool. The full acceptance criteria are in `gallery/journey-acceptance.json`. A different host, an inline checkout stage and a natural-language results drawer each need their own evidence. A stored TEST receipt requires a separate scoped readback.

### BookingCheckout in a page or drawer

Import `@kismet-tech/fixtures/guest-checkout.css` with your app's global styles. Use `BookingCheckout` with the same `initialView`, `adapter`, `brand` and `cardFrame` for a full page or `surface="drawer"`. The registry includes `booking.module.css` for the drawer shell. Override the component's `appearance` for color, typography, spacing and field treatment. The processor receives the supported theme options through the shared Fixture.

A recognized guest starts with `guest.state = 'verification-required'`. Mount your sign-in UI in `guest.signIn`, then reread the same-origin session once verification completes. A verified server session supplies the display name and optional masked card. A masked card only describes the account. It grants no ability to charge a stored payment method. The server authorizes the quote, rail, due-now amount and schedule. Render the receipt only from server evidence that reconciles the captured amount and currency with the reservation.

The gallery demonstrates these states with sample quotes, an on-screen verification code and disabled processor-field examples. The standard-rate connected TEST example requires the released SDK and Fixtures pair and an enabled TEST collection.

## Group landing pages

Every published Group uses the theme’s `Group` component. The Group supplies its name, introduction, hero, published rich-text story, FAQs, guide entries, reviews and child collections. Write a short description for the hero and put the longer narrative and inline collection images in `content.bodyHtml`. Editorial renders populated sections and supports a text-only layout when a hero is absent. Homes come from the Group member read. Their filters, map, dates and drawer use the same results fixture as search.

The optional seasonal offer in this starter demonstrates a proposed preview contract. Its Group ID must match the offer scope, and only its pinned homes appear. The preview popup shows an illustrative comparison. Live member pricing requires an eligible quote.
