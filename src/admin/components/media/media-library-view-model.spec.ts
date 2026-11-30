import {describe, expect, it} from 'vitest';

import {withMovingKey, withoutMovingKey} from './media-library-view-model';

describe('media library moving keys', () => {
    it('adds a key without mutating the previous set', () => {
        const keys = new Set(['a.png']);
        const next = withMovingKey(keys, 'b.png');
        expect([...next]).toEqual(['a.png', 'b.png']);
        expect([...keys]).toEqual(['a.png']);
    });

    it('removes a key without mutating the previous set', () => {
        const keys = new Set(['a.png', 'b.png']);
        const next = withoutMovingKey(keys, 'a.png');
        expect([...next]).toEqual(['b.png']);
        expect(keys.size).toBe(2);
    });
});
