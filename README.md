# Editorial for Next.js

[Deploy to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkismet-tech%2Fkismet-editorial-starter) · [Kismet developer documentation](https://developers.kismet.travel/)

Clone this repository, run `npm ci` and `npm run dev`, then open http://localhost:3000. A fresh clone starts with example homes. Vercel creates a repository in your own Git account. Self-host with `npm run build` and `npm start`.

## Connect your collection

Copy .env.example to .env.local for local development. Set the same variables on the intended Vercel environment and redeploy. Catalog keys belong to the server. Configure guest sign-in, tracking permissions and any checkout capability for the exact deployment origin before enabling them. Use a preview deployment to check changes before assigning a custom domain.

## Test a booking flow

Start with a home featured in a seasonal campaign. Open it from the group page,
select a party size and dates, and [check the stay against collection availability](https://developers.kismet.travel/api/reference/get-collection-availability/).
If the home is unavailable, offer another home from the same group. Keep the
selected dates as the guest moves between pages.

With a [TEST installation](https://developers.kismet.travel/guides/developer-access/)
and authorized inventory, ask your [coding agent](https://developers.kismet.travel/mcp/)
to rehearse a [sandbox booking request](https://developers.kismet.travel/api/reference/create-vacation-rental-booking-request/)
using synthetic guest details. Verify the receipt. This makes no reservation
and takes no payment. For real stays, [configure checkout](https://developers.kismet.travel/guides/checkout-integration/)
for your site.

## Seasonal campaign previews

The group page at `/groups/[slug]` can render a seasonal campaign for your
own collection. Supply the group's optional `landingPage` using the
[preview contract](src/lib/kismet/line-landing-preview.ts). Set the template to
`seasonal-promotion`, the mode to `review`, and the offer's Line ID to the
group's ID. The layout reads the campaign's hero, season, copy, member offer
and pinned homes from that data. Groups without a matching campaign use
the standard group layout.

[Winter Weekends](https://cascadia-editorial-preview.vercel.app/groups/winter-weekends)
is a worked Cascadia example. Supply your own homes, dates and terms. The
sample savings shown in a review campaign are illustrative. Actual bookable
rates come from the collection's pricing and quote flow.

## Agent storefront

The site serves /llms.txt, /robots.txt, /.well-known/poppy.json, /.well-known/oauth-protected-resource, /.well-known/mcp.json, /connectors/<brief> and /c/<collection>/mcp through the Kismet SDK. The optional expiring domain proof comes from the collection administrator. The SDK advertises the capabilities Kismet has verified for that hostname. Use the developer MCP in .mcp.json to build the integration and the guest server card to connect guest assistants.

[Agent discoverability](https://developers.kismet.travel/sdk/agent-discoverability/) · [Poppy discovery](https://developers.kismet.travel/sdk/poppy-discovery/)

## Validate a deployment

Run `npm run typecheck` and `npm run build` in the clone. After deploying, run `npm run check:site -- https://your-preview-host --env preview`. Open an actual listing from search, verify the home and dates, and check its public discovery links.

Coding agents can use the bundled Kismet developer skills in `.agents/skills` for catalog and semantic search, guest accounts, sandbox booking, fixtures, tracking and validation. The [Kismet Themes app](https://kismet-themes-app.vercel.app) distributes the separate theme-switching plugin. When changing a customized site, work on a preview branch and review the proposed edits before promotion.

### Member offers on a Group

Configure guest sign-in and connected catalog reads, publish the Group, and bind its ID to an installed booking-discount perk in the server-only `KISMET_LINE_OFFERS` setting (see `.env.example`). Pin the perk to homes in that Group. Enable branded award pages for the collection. Kismet issues guest awards under the operator’s configured policy.

A guest with a redeemable award sees its current terms on the Group and in the opening dialog. Kismet supplies the value, conditions and booking deadline. A LIVE award can lead to the collection’s branded award page for dated pricing and checkout. TEST awards display terms only. An expired, claimed, out-of-scope or unavailable award leaves the Group browsable. Verify with an awarded guest and an ineligible guest before publishing a campaign. Run the scope and handoff checks with `node --experimental-strip-types --test tests/line-award.test.mjs`.

## Optional public catalog

[Configure Fate discovery](docs/fate-discovery.md) only for an approved production site. It is disabled by default.
