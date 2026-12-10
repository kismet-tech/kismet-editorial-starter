import { definePage, KismetPageExposure, KismetPageType } from '@kismet-tech/sdk';
import { GuestProviderReturn } from '@/components/guest-provider-return';
import { kismetPageRoutes } from '@/lib/kismet/routes';
import { canonicalSiteOrigin } from '@/lib/kismet/site-origin';
const route = kismetPageRoutes.defineStaticPageRoute(async () =>
    definePage({
        type: KismetPageType.CUSTOM,
        exposure: KismetPageExposure.PRIVATE,
        canonicalUrl: canonicalSiteOrigin() + '/account/passkey-return',
        title: 'Returning to your account',
        data: { body: 'Complete guest sign-in.' },
    })
);
export const generateMetadata = route.generateMetadata;
function ReturnBody() {
    return <GuestProviderReturn provider="passkey" />;
}
export default route.renderPage(ReturnBody);
