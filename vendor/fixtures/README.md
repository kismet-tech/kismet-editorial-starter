# `@kismet-tech/fixtures`

## Main tarballs

Main-branch tarballs must be created with `npm run pack:main --workspace=@kismet-tech/fixtures`.
The tarball is written to `packages/fixtures/dist-packs/`, which is git-ignored: attach or upload it, never commit it.
The command stamps `0.1.0-main.<git-sha>` into the packed `package.json` and restores the
source manifest afterward. Before deploying a vendor swap, run
`npm run check:pack-version --workspace=@kismet-tech/fixtures -- old.tgz new.tgz`.

This version stamp and swap check are the KIS-21878 cache-busting contract.

Public, host-controlled React composition over Kismet's canonical commerce components.

This package is a new audited distribution boundary. It does not rename or expose the private `@kismet-tech/elements` package, and it does not copy its component implementations.

## Guest checkout telemetry

Use one collection-scoped browser tracker per page. The npm telemetry adapter
or the Cloudflare injection Worker supplies the visit and loads `k.js`.
Keep the host's consent configuration and session seed in place. A site using
only the React package also needs a tracker installation.

With live quote evidence, `GuestCheckout` publishes the first ready quote
and each accepted payment attempt through the shared visitor buffer in both
page and sheet layouts. The tracker forwards `checkout_open` and
`payment_submit` with the adopted visit ID. A confirmed reservation can
also reach the configured purchase destination. The server records the booking.
Fixture and TEST quotes skip this default bridge. Passing `emit` replaces the
bridge for every mode, so the host controls any custom routing.

## Beta discovery and detail slice

### Host-owned layout knobs

- `imageAspectRatio` (e.g. `"4 / 3"`) sets the results card image ratio.
- `--kismet-results-columns` (style prop or CSS) overrides the desktop results
  column count — the stylesheet ships responsive defaults of 1 (base), 2
  (≥640px), and 3 (≥1024px) for the results grid it renders, so hosts need no
  grid CSS of their own. `--kismet-results-gap` tunes the gutter.

```tsx
import {
  VacationRentalResults,
} from '@kismet-tech/fixtures';
import type { VacationRentalCardData } from '@kismet-tech/fixtures/contracts';
import '@kismet-tech/fixtures/styles.css';

export function Results({ rentals }: { rentals: VacationRentalCardData[] }) {
  return (
    <VacationRentalResults
      products={rentals}
      links={links}
    />
  );
}
```

`VacationRentalCard` and `VacationRentalResults` are pack vocabulary aliases over `BookableProductCard` and `BookableProductResults`. They are one implementation.

## Links: the host's route resolver (KIS-18815)

Fixtures never builds an address. Every link a composite renders — property,
reviews/rates sub-pages, group, group index, article, article index, collection
home, Reserve, share — comes from ONE resolver the host supplies. It answers from
**declared routes only**; `null` means the link is not rendered (no `#`, no guessed
path).

Pass either prop to any composite, or wrap the page once in `WlLinkResolverProvider`:

- `links` — the SDK's `WlLinkContext` (from `client.whiteLabelRoutes.linkContext({ host })`
  once it ships). Serializable, so it is safe from a Next Server Component:
  ```ts
  const links = {
    propertyServingUrls: { 'sea-glass': '/stays/sea-glass/' },
    groupServingUrls: { 'north-shore': '/areas/north-shore/' },
    blogPostServingUrls: { 'coast-plan': '/stories/coast-plan/' },
    pageServingUrls: { GROUP_INDEX: '/areas/', BLOG_INDEX: '/stories/', COLLECTION: '/stays/' },
  };
  ```
  Undeclared slugs render no link. Links render host-relative, and a PROPERTY link
  carries the stay as `?checkIn=&checkOut=&guests=`. `hostServesGroupConvention`
  (off by default) and `draftMode` behave as in the SDK.
- `resolveHref(target, stay) => string | null` — client code that wants full
  control. `target` is the SDK's `WlPageTarget` (`pageType`, optional `entitySlug`,
  optional `subPage: 'reviews' | 'rates'`).

`resolveReserveHref` (PROPERTY + stay + `#book`) and `resolveShareHref` (absolute
PROPERTY) build the two derived links from the same resolver. The types mirror
`@kismet-tech/sdk/links` and will be imported from it when that export ships.

## Natural-language search

The package exposes the two released placements over the same Action Bar and
SDK query contract:

- `NaturalLanguageSearchBar` — inline/results-page controls that flip from
  structured filters into an Ask field.
- `NaturalLanguageSearchTrigger` — a sparkle corner trigger that expands into
  the NL-only bar and returns to a match-count pill when collapsed.

Pass the SDK method as data authority; Fixtures never accepts or stores a key:

```tsx
import { createKismetClient } from "@kismet-tech/sdk";
import {
  NaturalLanguageSearchBar,
  NaturalLanguageSearchTrigger,
} from "@kismet-tech/fixtures";
import "@kismet-tech/fixtures/styles.css";

const client = createKismetClient({
  apiKey: process.env.NEXT_PUBLIC_KISMET_PUBLISHABLE_KEY!,
  collection: "coastal-stays",
  baseUrl: process.env.NEXT_PUBLIC_KISMET_API_BASE!,
});

<NaturalLanguageSearchBar
  collection="coastal-stays"
  search={client.bookableProduct.search}
  placement="inline"
/>

<NaturalLanguageSearchTrigger
  collection="coastal-stays"
  search={client.bookableProduct.search}
  label="Find your stay"
/>
```

Mount one NL orchestrator per page. The search operation requires the
collection-scoped `search.read` grant. Results rank discovery fit only; they do
not assert availability, quote a stay, or enter checkout.

## Property detail

The detail fixture accepts the SDK outputs directly. Reviews and policy links
remain separate inputs because those API operations have independent paging and
freshness contracts.

```tsx
const [property, reviews, policies] = await Promise.all([
  kismet.vacationRental.get('sample-stay'),
  kismet.vacationRental.reviews.list('sample-stay'),
  kismet.vacationRental.policies.list('sample-stay'),
]);

return (
  <VacationRentalDetail
    product={property}
    reviews={reviews}
    policies={policies.data}
  />
);
```

`VacationRentalDetail` is an alias over the generic
`BookableProductDetail`. It renders published content, gallery, spaces,
amenity highlights, nearby text, reviews, and effective policy links. It does
not contain checkout or payment behavior; the trusted booking fixture owns that
boundary.

`links` and `savedIds` are serializable and safe to pass from a Next Server Component. `resolveHref` and event callbacks are available only when the host composition is already client-owned.

### Booking rail data (host loaders)

The detail's booking rail (also `BookableProductBookingRail` on its own) reads its
calendar, its fee-inclusive nightly price and its all-in stay total from kismet.travel
by default. A host that serves its own data (a Next.js site, an SDK starter in test
mode) passes **all three loaders together**. TypeScript rejects `loadCalendar` without
`loadStayPrice` and `loadStayTotal` (KIS-22109): the calendar is room-only, so a rail
priced from it alone printed "$40 / night + tax" for a $160.05 stay.

`loadStayPrice` answers in the card's own contract, `BookableProductCardStayAvailability`
(the shape cards take as `stayAvailability`). `nightlyPrice.amountMinor` is the
**fee-inclusive average per night** in the currency's **minor units** (USD cents; JPY yen).

```tsx
<VacationRentalDetail
  product={property}
  loadCalendar={(slug, { signal }) => fetchSdkCalendar(slug, { signal })}
  loadStayPrice={async (slug, { checkIn, checkOut, guests, signal }) => {
    // Your availability read for this stay. Its nightly price must include every non-tax fee:
    // (room + fees) / nights. Here `nightlyMinor` is already in minor units of `currency`.
    const stayRow = await fetchSdkStayAvailability(slug, { checkIn, checkOut, guests, signal });
    if (!stayRow || stayRow.available === null) return { status: 'unknown' };
    if (!stayRow.available) return { status: 'unavailable' };
    return { status: 'available', nightlyPrice: { amountMinor: stayRow.nightlyMinor, currency: stayRow.currency } };
  }}
  loadStayTotal={async (slug, { checkIn, checkOut, guests, signal }) =>
    ({ totalMinor: 18146, currency: 'USD' })} // $181.46, minor units
/>
```

| Loader | Returns | Rail shows |
|---|---|---|
| `loadCalendar` | the calendar (`loadSheetData`'s `.calendar` shape) | dates, stay rules, Reserve |
| `loadStayPrice` | `{ status: 'available', nightlyPrice: { amountMinor: 16005, currency: 'USD' } }` | "$160 / night + tax" |
| | `{ status: 'unknown' }` (or `'loading'`, or `available` with no `nightlyPrice`) | no per-night price (never a calendar rate) |
| | `{ status: 'unavailable' }` | "Not available for these dates" |
| `loadStayTotal` | `{ totalMinor, currency }`, or `null` = no quote | "$181 total" (replaces the nightly line) |

The desktop rail and the mobile drawer share one `loadStayPrice` call per stay.
The rule and its reasons: `.claude/SOP/BOOKING-RAIL-PRICING.md` in this repo.

A loader that **rejects** is a failure, not "no quote": the rail logs one
`console.warn` (loader, slug, reason) and keeps the safe state. Return
`null` / `{ status: 'unknown' }` only for a real "no quote".

Leave out all three to keep the kismet.travel / Elements behaviour. On desktop
the rail column spans the whole detail (flow and Location map), sticking below
`--kismet-sticky-top`.

The v0.7.1 group projection is supported by the same rule:

```tsx
<VacationRentalGroupIndex
  groups={groups}
  collectionSlug="coastal-collection"
  collectionName="Coastal Collection"
  links={links}
/>
```

`VacationRentalGroupIndex` is an alias over `BookableProductGroupIndex`. The host declares each group's route; the fixture never guesses one.

## Stay selection

`VacationRentalStayPicker` accepts the SDK calendar response directly and uses
the same calendar core as Kismet's hosted commerce surfaces. The host controls
the selected dates and guest count, then opens the separately installed secure
booking fixture from `onContinue`.

```tsx
<VacationRentalStayPicker
  productName={property.name}
  calendar={calendar}
  checkIn={checkIn}
  checkOut={checkOut}
  onDatesChange={(nextCheckIn, nextCheckOut) => {
    setCheckIn(nextCheckIn);
    setCheckOut(nextCheckOut);
  }}
  guests={guests}
  onGuestsChange={setGuests}
  maxGuests={property.capacity.maxGuests}
  onContinue={(selection) => openKismetBooking(selection)}
/>
```

The picker validates synchronized availability, arrival/departure restrictions,
minimum stay, and capacity. A missing nightly rate remains an available night;
it means price is withheld. The picker never calculates or labels a stay total.
Taxes, fees, eligibility, expiry, payment, and the payable total belong to the
secure booking fixture.

Use `@kismet-tech/fixtures/contracts` for DTO types in server loaders. That entry does not import React; the root entry is explicitly a React client-component boundary. SDK DTOs pass directly into the fixtures, so host sites do not need a public mapping layer.

The current slice renders published discovery/detail data and indicative nightly floors. An indicative nightly floor is not a stay quote and is never presented as one. The host owns SDK fetching, routing, error boundaries, and page caching.

Booking/payment and signed-in account drawers remain separate trusted boundaries.
They will be distributed only with their reviewed BFF, session, CSRF, and
payment-internal contracts.

## Guest account UI — 0.1.0-beta.3

`GuestLoginTrigger`, `GuestLoginDialog`, `GuestSignInOptions`, and
`GuestAccountDrawer` provide themeable guest chrome. Import the scoped
`@kismet-tech/fixtures/guest.css` when mounting on an existing website; the full
`styles.css` also includes these styles. They inherit the `--vr-*` theme tokens.

The login dialog embeds an HTTPS Kismet-controlled surface and accepts messages
only from its configured origin **and its own iframe**. `onComplete()` is a
notification: the host must re-read its same-origin BFF session before showing
real signed-in data. It receives no identity, session token, or authorization.
Credentials, OAuth, WebAuthn, cookies and guest API requests belong to the trusted
auth/BFF integration, not these presentational components. Pass `available: false`
for providers that are not configured. The account drawer displays only the
collection-scoped guest projection supplied by that integration.

The Hallson preview in `previews/login-106` deliberately simulates these states.
Its Google, Apple, email and passkey choices are UI rehearsals; they do not
authenticate guests. The beta artifact is an evaluation release, not a production
login implementation.

### Header account slots and API branding (beta.4)

`GuestLoginTrigger` can be placed directly in a header. `GuestLoginTriggers` mounts the same controlled trigger into every `[data-kismet-guest-account]` slot, including separate desktop, mobile, and sticky headers. Keep one controller for the dialog, drawer, and API session. `GuestLoginPanel` supports first-party BFF content; `GuestLoginDialog` retains its exact-origin iframe contract.

Pass the collection API's logo as `brandLogoUrl` to the panel, dialog, and drawer. An invalid or failed image falls back to `brandName`. Google and Apple icons are official assets (see PROVIDER-ASSETS.md); the host supplies provider availability. Icons are not evidence that authentication is configured.

### Inherited guest styling (beta.5)

Guest chrome uses the same `--vr-font-body`, `--vr-font-heading`, `--vr-text`,
`--vr-text-muted`, `--vr-background`, `--vr-surface`, `--vr-border`,
`--vr-accent`, `--vr-on-accent`, `--vr-radius-md`, `--vr-radius-lg`, and
`--vr-shadow-lg` variables as the stay fixtures. Fonts inherit from the mounting
context when no font token is set. Load shared theme variables on a common
ancestor of the header slots and account controller (usually the site root).
The fixture stylesheet does not assign a theme to the host page.

Use `GuestLoginPanel` for content that inherits the page's CSS. Native dialogs
retain their DOM inheritance in the browser top layer. `GuestLoginDialog` still
supports isolated authentication frames, but the frame document must load its
own theme stylesheet; cross-origin CSS does not inherit. Official provider
logos and the Google button's prescribed typography/colors remain branded.
# Server-driven group results

`BookableProductGroupPage.resultsProps` forwards result configuration without
replacing the group's header, reviews, stories, or FAQs. For paginated API data,
set `serverDriven: true` and use `onResultsQueryChange(search)` to navigate through
your framework router. The host must load the complete filtered, ordered result
set from the SDK; the Fixture does not re-sort a partial page.

To keep non-matching homes on screen (KIS-21011), set `showFilterMisses: true`
and pass the scope's other homes, in the same sort, as `filterMissProducts`.
They render greyed after a "Do not match your filters" divider. Counts and map
pins use `products` only. Client-filtered grids derive the misses themselves.

Provide `loadSheetData(slug, { checkIn, checkOut, guests, signal })` to load the
selected property's normalized SDK detail and calendar through your same-origin
server route. Return `{ product, calendar }`. Forward the abort signal, reject
failed requests, and keep server credentials on the server. The Fixture cancels
obsolete loads, rejects a mismatched product slug, and renders explicit loading
and unavailable states. It never falls back to a private storefront endpoint.
The existing PropertySheet remains discovery-only; calendar values are
indicative, not checkout quotes. Supply `mapCanvas` for a host-owned map or
location view.

## Contributor interview: how the four fit (KIS-23270 to KIS-23273)

A contributor (today: the owner of a home) tells the story of a subject (a home) in a chat. Staff make quotes from the answers. Guests read the quotes.

| Step | Who | Fixture | The site reads with the SDK |
|---|---|---|---|
| 1. Start | Contributor | `CollectionContributorHome` | `Kismet.contributor()`, `useContributorRoles` |
| 2. Talk | Contributor | `KismetChatUi` | `Kismet.chat()`, `useChatController` |
| 3. Check and send | Contributor | `CollectionContributorAnswers` | `contributorApi.answers`, `buildContributorAnswersSubmission` |
| 4. Read | Guest | `ContributorQuote`, `ContributorQuoteList` | `Kismet.getContributorQuotes`, `contributorQuotesFromShowcase` |

`ContributionLoadingStatus` (`loadingLine`) is the one loading state of the chat and contributor Fixtures; a site may use it for its own loading around them.

Rules for all four:

- A Fixture makes no request, reads no storage and imports no SDK code. The site gives data and callbacks as props. `npm run check:boundary` fails the build if `dist/index.js` imports `@kismet-tech/sdk`.
- A Fixture never navigates. Each link comes from a `resolve…Href` prop; `null` draws no link.
- Every word is in a `copy` prop: `<NAME>_DEFAULT_COPY` plus a `Partial` override. No default holds a client name.
- The prop types are local mirrors of the SDK types (`@kismet-tech/fixtures/contracts`), so an SDK value is passed with no mapping.
- The layout follows the width of the Fixture's own box (container queries), not the window.
- Each root has `data-kismet-fixture="<name>"` and a state attribute. Tests and analytics read those, not class names.

### `KismetChatUi` (KIS-23270)

One chat, by voice or by typed words, drawn from the state of the SDK chat controller.

```tsx
'use client';
import { KismetChatUi, KISMET_CHAT_UI_DEFAULT_COPY, createKismetChatUiCardAnswerWords } from '@kismet-tech/fixtures';
import { isChatVoiceSupported, useChatController } from '@kismet-tech/sdk/chat';

const { controller } = useChatController({
  chat,                                  // Kismet.chat(chatType, subject)
  participantKey: guestProfileId,
  cardAnswerWords: createKismetChatUiCardAnswerWords(KISMET_CHAT_UI_DEFAULT_COPY),
  onEvent: (chatEvent) => emit(chatEvent), // the site sends events; the Fixture never does
});
// The hook opens the chat one time and hangs up on unmount. Do not call open() or destroy() with the hook.

<KismetChatUi
  chatController={controller}
  voiceConsent={chat.voice}               // KIS-24194: the server's voice terms (SDK KIS-24185)
  isVoiceSupportedInThisBrowser={isChatVoiceSupported()}
  onChangeWrittenAnswersRequested={() => router.push(answersHref)}
  onTypeAnswersInsteadRequested={() => router.push(answersHref)}
/>
```

- `useChatController` calls `open()` and `destroy()` (a site with its own controller calls them itself). The Fixture calls only `startVoice`, `toggleMuted`, `sendTypedMessage`, `answerCard`, `finish` and `retry`.
- State attributes on the root: `data-kismet-chat-screen` (`opening`, `could-not-open`, `first-screen`, `conversation`, `writing-up`, `ended`), `data-kismet-chat-status`, `data-kismet-chat-thread-state`, `data-kismet-chat-voice-activity`, `data-kismet-chat-layout`.
- Optional props: `typedMessageMode`, `subjectPhotoUrl`, `assistantAvatarImageUrl`, `resolvePlacePageHref`, `resolvePlacePhotoUrl`, `shortestVoiceCallWorthOpeningSeconds` (20), `showVoiceSecondsLeftAtOrBelowSeconds` (120).
- Voice consent (KIS-24194; contract KIS-24184): the Fixture reads the server's terms through `voiceConsent.getVoiceTerms()` and shows `termsText` exactly, with an "I agree" box. Ticking it sends only `termsChecksum` (`voiceConsent.acceptVoiceTerms`); every start button stays off until that succeeds. A stale checksum (409 `voice-consent-terms-mismatch`) loads the new text and asks again. The site cannot change the terms text: Kismet owns it. `copy.voiceConsentTerms` is gone; the `voiceTerms…` copy keys hold the words around the terms.
- It must not: start a call outside a tap, keep a call open after `finish`, show a vendor name, or offer "Call again" when the voice time is used.

### `CollectionContributorHome` (KIS-23271)

What one contributor has on one collection: sign-in, the start from an invite link, the to-do list, the phone check and one card per home.

```tsx
const contributorApi = useMemo(() => Kismet.contributor(), []);
const contributorRolesReadState = useContributorRoles(contributorApi);

<CollectionContributorHome
  collectionName="Example Stays"
  guestSessionState={guestSessionState}               // the site's own guest session read
  contributorProfile={contributorProfile}             // contributorApi.profile.get()
  contributorRolesReadState={contributorRolesReadState}
  invitePreview={invitePreview}                       // read on the server from the invite cookie; undefined = no invite
  resolveChatHref={(subject) => `/contribute/${subject.slug}/chat`}
  resolveAnswersHref={(subject) => `/contribute/${subject.slug}/answers`}
  contributorHomeHref="/contribute"
  signInHref="/contribute"
  guestSignIn={{ isGoogleSignInAvailable: true, onStartGoogleSignIn }}
  onSendPhoneCode={() => contributorApi.phone.sendCode()}
  onVerifyPhoneCode={(sixDigitCode) => contributorApi.phone.verifyCode(sixDigitCode)}
  onRedeemInvite={(redeemInput) => contributorApi.invite.redeem(redeemInput)}
  onSaveContributorProfile={(profileUpdate) => contributorApi.profile.save(profileUpdate)}
  onSignOut={() => contributorApi.signOut()}
  onContributorChanged={reloadSessionRolesAndProfile}
  onInviteRedeemed={(subject) => router.push(`/contribute/${subject.slug}/chat`)}
/>
```

- Nine views, first match wins, on `data-kismet-contributor-home-view`: invite link not active, invite with another person signed in, invite start, invite account form, checking, signed out, unavailable, no roles, signed in. `collectionContributorHomeViewOf` is exported for the site's own tests.
- A failed call shows a line of `copy` (`signInFailed`, `inviteStartFailed`, `accountCreateFailed`, `phoneCheckSendFailed`, `phoneCheckVerifyFailed`, `googleStartFailed`; `inviteNoLongerValid` for a used or expired invite (410 or an `invite-*` code, invite steps only); `phoneCodeNeedsNewCode` for an expired or locked texted code; `tooManyTriesTryLater` for HTTP 429). The error's own message is never shown.
- The Fixture never sees the invite token. The token stays in an HttpOnly cookie that the site's server route reads.
- The email choice shows only when `guestSignIn.onRequestEmailCode` is given.
- `signInContext` says what a link knows before sign-in: `contributorRelationship` (who: `OWNER`, `OPERATOR`, `STAFF`, `GUEST`, `PARTNER`), `subjectKind` (what: `HOME`, …) and `purpose` (why: `open-chat`, `see-answers`, `confirm-phone`). The Fixture builds the words: title = why, line = what ("About your home. It takes about 5 minutes."). Declare it per link on your site. For a new subject kind add one noun: `copy.signInSubjectNounBySubjectKind`. Nothing known: the neutral "Sign in".
- The signed-in view marks its sections with `data-kismet-contributor-home-section` (`to-do`, `homes`, `help`), so a site menu can scroll to them.
- Theme: `--kismet-contributor-home-{highlight,band,max-width}` and the shared `--kismet-contribution-*` variables.

### `CollectionContributorAnswers` (KIS-23272)

Every answer of one contributor: three labels (to finish, sent, on the site), filters with counts, edit with autosave, submit per home, and the published quotes under an answer.

```tsx
import { buildContributorAnswersSubmission } from '@kismet-tech/sdk/contributor';

<CollectionContributorAnswers
  answersLoaders={{
    listAnswers: (query) => contributorApi.answers.list(query),
    saveAnswer: (saveInput, options) => contributorApi.answers.save(saveInput, options),
    buildAnswersSubmitInput: buildContributorAnswersSubmission,
    submitAnswers: (submitInput) => contributorApi.answers.submit(submitInput),
  }}
  initialAnswersPage={answersPageFromServer}          // optional: the first paint needs no request
  chosenSubjectIdOrSlug={subjectSlugFromUrl}
  onAnswersFilterChange={writeFilterToUrl}
  resolveChatHref={(subject) => `/contribute/${subject.slug}/chat`}
  signInHref="/contribute"
/>
```

- States on `data-kismet-contributor-answers-state`: `loading`, `ready`, `empty`, `failed`, `signed-out`, `no-roles`. HTTP 401 from a loader calls `onSignedOut` one time.
- One row is open at a time. It saves after `saveAnswerAfterQuietMilliseconds` (1200), on blur, on Done and before a submit. The newest words win; there is no conflict chooser.
- Submit sends all answers of one home: save, read the full page, build, submit, `onAnswersSubmitted`, read again.
- It must not: show a revision number or an id, make an idempotency key, submit a filtered page, let a quote be edited, add a fourth label, or search.
- The loaders are generic over the page type: `CollectionContributorAnswers` takes the type of the page that `answersLoaders.listAnswers` returns, and gives that same page to `buildAnswersSubmitInput`. The SDK wiring above compiles under `strict` with no cast, because the SDK page (`role: ContributorRoleKind`) reaches the SDK builder unchanged.
- An answer is limited to 6000 characters (`CONTRIBUTOR_ANSWER_MAXIMUM_CHARACTER_COUNT`): the box has `maxLength`. When a save is rejected with HTTP 400 `validation`, the row shows `copy.answerTooLongNote` and keeps the words; the person shortens and the autosave runs again.
- After Done on a row, with more than one page loaded, the loaded rows stay and only the counts and the subject list are read again. The edited row keeps its saved words and focus returns to its Edit button.
- Theme: `--kismet-contributor-answers-{band,max-width}`.

### `ContributorQuote` and `ContributorQuoteList` (KIS-23273)

One published quote of a contributor on a guest page, for a home or for a place.

```tsx
const quotes = await Kismet.getContributorQuotes({ subjectKind: 'HOME', vacationRentalSlug });

<ContributorQuoteList
  quotes={quotes}
  heading="Why the owner loves it"
  resolveHref={(linkAttrs) => siteHrefOf(linkAttrs)}
  resolveContributorHomeHref={(contributorHome) => `/stays/${contributorHome.slug}`}
  onEvent={(quoteEvent) => emit(quoteEvent)}
/>
```

- It never changes the words of a quote. It adds curly quotes only when the words have none.
- A link mark is a link only when `resolveHref` gives an href.
- The three quote events go to `onEvent`; the site calls emit.
