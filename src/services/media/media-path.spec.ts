import {describe, expect, it} from 'vitest';

import {MediaAsset} from '@/types/media';

import {
    allFolders,
    baseName,
    childFolders,
    folderChain,
    folderName,
    folderOf,
    folderPreview,
    isMarkerKey,
    isWithinFolder,
    keyInFolder,
    markerKey,
    parentFolder,
    sanitizeFolder,
} from './media-path';

const asset = (
    key: string,
    lastModified = '2024-01-01T00:00:00.000Z',
): MediaAsset => ({
    key,
    url: `https://assets.example.com/${key}`,
    size: 0,
    lastModified,
});

describe('folderOf', () => {
    it('returns everything before the last slash', () => {
        expect(folderOf('logos/abc-logo.png')).toBe('logos');
        expect(folderOf('brand/logos/abc-logo.png')).toBe('brand/logos');
    });

    it('returns null for a root key', () => {
        expect(folderOf('abc-logo.png')).toBeNull();
    });
});

describe('baseName', () => {
    it('strips the folder path from the key', () => {
        expect(baseName('logos/abc-logo.png')).toBe('abc-logo.png');
        expect(baseName('brand/logos/abc-logo.png')).toBe('abc-logo.png');
    });

    it('returns the key unchanged with no folder', () => {
        expect(baseName('abc-logo.png')).toBe('abc-logo.png');
    });
});

describe('keyInFolder', () => {
    it('prefixes the base name with the folder', () => {
        expect(keyInFolder('logos/abc-logo.png', 'brand')).toBe(
            'brand/abc-logo.png',
        );
        expect(keyInFolder('abc-logo.png', 'brand/logos')).toBe(
            'brand/logos/abc-logo.png',
        );
    });

    it('moves a nested key back to the root', () => {
        expect(keyInFolder('brand/logos/abc-logo.png', null)).toBe('abc-logo.png');
    });
});

describe('folder markers', () => {
    it('lives inside the folder it keeps', () => {
        expect(markerKey('brand/logos')).toBe('brand/logos/.keep');
        expect(isMarkerKey('brand/logos/.keep')).toBe(true);
        expect(isMarkerKey('brand/abc-.keep')).toBe(false);
        expect(isMarkerKey('abc.png')).toBe(false);
    });
});

describe('folder path helpers', () => {
    it('finds the parent and the name', () => {
        expect(parentFolder('brand/logos')).toBe('brand');
        expect(parentFolder('brand')).toBeNull();
        expect(folderName('brand/logos')).toBe('logos');
    });

    it('lists the chain of ancestors', () => {
        expect(folderChain('a/b/c')).toEqual(['a', 'a/b', 'a/b/c']);
        expect(folderChain(null)).toEqual([]);
    });

    it('matches the folder and its descendants only', () => {
        expect(isWithinFolder('a', 'a')).toBe(true);
        expect(isWithinFolder('a/b', 'a')).toBe(true);
        expect(isWithinFolder('ab', 'a')).toBe(false);
        expect(isWithinFolder(null, 'a')).toBe(false);
    });
});

describe('sanitizeFolder', () => {
    it('lowercases and dashes free text', () => {
        expect(sanitizeFolder(' Project Logos! ')).toBe('project-logos');
    });

    it('keeps nesting and drops empty segments', () => {
        expect(sanitizeFolder('/Brand / Logos 2026//')).toBe('brand/logos-2026');
    });

    it('returns null for empty input', () => {
        expect(sanitizeFolder('   ')).toBeNull();
        expect(sanitizeFolder(' / ')).toBeNull();
    });
});

describe('allFolders', () => {
    it('lists asset and kept folders with their ancestors', () => {
        const assets = [
            asset('logos/a.png'),
            asset('b.png'),
            asset('brand/icons/c.png'),
            asset('logos/d.png'),
        ];

        expect(allFolders(assets, ['empty', 'docs/2026'])).toEqual([
            'brand',
            'brand/icons',
            'docs',
            'docs/2026',
            'empty',
            'logos',
        ]);
    });
});

describe('childFolders', () => {
    it('returns the direct children of a folder', () => {
        const folders = ['a', 'a/b', 'a/b/c', 'a/d', 'e'];
        expect(childFolders(folders, null)).toEqual(['a', 'e']);
        expect(childFolders(folders, 'a')).toEqual(['a/b', 'a/d']);
        expect(childFolders(folders, 'e')).toEqual([]);
    });
});

describe('folderPreview', () => {
    it('returns the newest assets of the folder and its total', () => {
        const assets = [
            asset('logos/a.png', '2024-01-01T00:00:00.000Z'),
            asset('logos/b.png', '2024-03-01T00:00:00.000Z'),
            asset('root.png', '2024-05-01T00:00:00.000Z'),
            asset('photos/c.png', '2024-04-01T00:00:00.000Z'),
            asset('logos/d.png', '2024-02-01T00:00:00.000Z'),
        ];
        const {previews, total} = folderPreview(assets, 'logos', 2);
        expect(previews.map((item) => item.key)).toEqual([
            'logos/b.png',
            'logos/d.png',
        ]);
        expect(total).toBe(3);
    });

    it('counts assets in subfolders too', () => {
        const assets = [asset('a/x.png'), asset('a/b/y.png'), asset('ab/z.png')];
        expect(folderPreview(assets, 'a').total).toBe(2);
    });

    it('returns nothing for a folder without assets', () => {
        expect(folderPreview([asset('root.png')], 'logos')).toEqual({
            previews: [],
            total: 0,
        });
    });
});
