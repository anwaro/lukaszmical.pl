import {describe, expect, it} from 'vitest';

import {monogramResolverExamples} from './monogram-resolver-examples';

describe('monogram-resolver-examples', () => {
    it('lists every example once', () => {
        const names = monogramResolverExamples.map((example) => example.name);

        expect(new Set(names).size).toBe(names.length);
    });

    it('points every example at the monogram-resolver public folder', () => {
        for (const example of monogramResolverExamples) {
            expect(example.url.startsWith('/monogram-resolver/')).toBe(true);
        }
    });
});
