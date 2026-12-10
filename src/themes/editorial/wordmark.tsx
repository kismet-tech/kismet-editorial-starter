import { brand, copy } from './profile';
import { TextWordmark } from './text-wordmark';

export const brandName = brand.name ?? copy.siteName;

export function Wordmark() {
    return (
        <TextWordmark
            name={brand.wordmark?.prefix ?? brandName}
            emphasis={brand.wordmark?.emphasis}
        />
    );
}
