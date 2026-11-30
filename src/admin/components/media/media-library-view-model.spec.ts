import {describe, expect, it} from 'vitest';

import {
    findAsset,
    mediaLocationHref,
    readMediaLocation,
    withMovingKey,
    withoutMovingKey,
} from './media-library-view-model';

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

describe('media library location', () => {
    it('reads the folder and file from the search params', () => {
        const params = new URLSearchParams('folder=a%2Fb&file=a%2Fb%2Fc.png');
        expect(readMediaLocation(params)).toEqual({
            folder: 'a/b',
            file: 'a/b/c.png',
        });
    });

    it('treats missing or empty params as the root without a preview', () => {
        expect(readMediaLocation(new URLSearchParams('folder='))).toEqual({
            folder: null,
            file: null,
        });
    });

    it('builds an href that round-trips', () => {
        const href = mediaLocationHref('/admin/media', {
            folder: 'a b/c',
            file: 'a b/c/d.png',
        });
        const params = new URL(href, 'http://x').searchParams;
        expect(readMediaLocation(params)).toEqual({
            folder: 'a b/c',
            file: 'a b/c/d.png',
        });
    });

    it('drops the query string for the root', () => {
        expect(mediaLocationHref('/admin/media', {folder: null, file: null})).toBe(
            '/admin/media',
        );
    });

    it('finds the asset by key, or null', () => {
        const assets = [{key: 'a.png'}, {key: 'b.png'}];
        expect(findAsset(assets, 'b.png')).toBe(assets[1]);
        expect(findAsset(assets, 'gone.png')).toBeNull();
        expect(findAsset(assets, null)).toBeNull();
    });
});
