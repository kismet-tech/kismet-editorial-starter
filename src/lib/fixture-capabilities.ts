// Next substitutes the installed Fixtures capability at build time. Source-only tests use the legacy path.
declare const KISMET_FIXTURE_WINDOW_SUPPORT: boolean;
export const supportsCalendarWindows =
    typeof KISMET_FIXTURE_WINDOW_SUPPORT !== 'undefined' && KISMET_FIXTURE_WINDOW_SUPPORT;
