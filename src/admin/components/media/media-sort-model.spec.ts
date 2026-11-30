import {describe, expect, it} from 'vitest';

import {MediaAsset} from '@/types/media';

import {parseMediaSort, sortableName, sortAssets} from './media-sort-model';

const asset = (key: string, size: number, lastModified: string): MediaAsset => ({
    key,
    url: `https://assets.example.com/${key}`,
    size,
    lastModified,
});

const assets = [
    asset('brand/k3j9a-zebra.png', 300, '2024-02-01T00:00:00.000Z'),
    asset('p0x1q-apple-10.png', 100, '2024-03-01T00:00:00.000Z'),
    asset('a8d2e-apple-9.png', 200, '2024-01-01T00:00:00.000Z'),
];

const keys = (list: MediaAsset[]) => list.map((item) => item.key);

describe('sortAssets', () => {
    it('sorts by date', () => {
        expect(keys(sortAssets(assets, 'newest'))).toEqual([
            'p0x1q-apple-10.png',
            'brand/k3j9a-zebra.png',
            'a8d2e-apple-9.png',
        ]);
        expect(keys(sortAssets(assets, 'oldest'))[0]).toBe('a8d2e-apple-9.png');
    });

    it('sorts by name without the folder and the upload prefix', () => {
        expect(keys(sortAssets(assets, 'name-asc'))).toEqual([
            'a8d2e-apple-9.png',
            'p0x1q-apple-10.png',
            'brand/k3j9a-zebra.png',
        ]);
        expect(keys(sortAssets(assets, 'name-desc'))[0]).toBe(
            'brand/k3j9a-zebra.png',
        );
    });

    it('sorts by size', () => {
        expect(keys(sortAssets(assets, 'size-desc'))[0]).toBe(
            'brand/k3j9a-zebra.png',
        );
        expect(keys(sortAssets(assets, 'size-asc'))[0]).toBe('p0x1q-apple-10.png');
    });

    it('does not mutate the input', () => {
        const copy = [...assets];
        sortAssets(assets, 'name-asc');
        expect(assets).toEqual(copy);
    });
});

describe('sortableName', () => {
    it('drops the folder and the random prefix', () => {
        expect(sortableName('brand/k3j9a-hero-baner.jpg')).toBe('hero-baner.jpg');
    });
});

describe('parseMediaSort', () => {
    it('falls back to the newest first', () => {
        expect(parseMediaSort('size-asc')).toBe('size-asc');
        expect(parseMediaSort('bogus')).toBe('newest');
        expect(parseMediaSort(null)).toBe('newest');
    });
});
