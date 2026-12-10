export declare const SAMPLE_DATA_NOTICE_DISMISSED_KEY: string;
export declare function readSampleDataNoticeDismissed(
    storage: Pick<Storage, 'getItem'> | undefined
): boolean;
export declare function writeSampleDataNoticeDismissed(
    storage: Pick<Storage, 'setItem'> | undefined
): void;
