import { sendKismetVisitorEvent } from '@kismet-tech/sdk/events';

// Called by Fixtures versions that expose the drawer's committed Apply callback.
export const filterJourney = {
    onFilterApplied() {
        sendKismetVisitorEvent('search:filter', {}, { emitter: 'results-filter-drawer' });
    },
};
