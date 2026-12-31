// Fixtures already wrote the new layout into history. A fragment-only
// location.replace can synchronously fire popstate again without fetching
// any more pins. Replace the current entry and request one real document.
export function layoutRefresh(map: boolean, browser: Pick<Window, 'history' | 'location'>) {
    let navigating = false;
    return function changeLayout() {
        if (navigating) return;
        const url = new URL(browser.location.href);
        if ((url.searchParams.get('layout') === 'map') === map) return;
        navigating = true;
        url.searchParams.delete('resultsPage');
        url.searchParams.delete('resultsCursor');
        url.searchParams.delete('sheet');
        url.hash = 'rental-results';
        browser.history.replaceState(browser.history.state, '', url.href);
        browser.location.reload();
    };
}
