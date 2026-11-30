import {describe, expect, it} from 'vitest';

import {numberSumsResolverExamples} from './number-sums-resolver-examples';

describe('number-sums-resolver-examples', () => {
    it('lists every example once', () => {
        const names = numberSumsResolverExamples.map((example) => example.name);

        expect(new Set(names).size).toBe(names.length);
    });

    it('points every example at the number-sums-resolvers public folder', () => {
        for (const example of numberSumsResolverExamples) {
            expect(example.url.startsWith('/number-sums-resolvers/')).toBe(true);
        }
    });
});
