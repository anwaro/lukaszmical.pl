import {describe, expect, it} from 'vitest';

import {MediaAsset} from '@/types/media';

import {
    dropOverlayMessage,
    dropTargetId,
    emptyGridMessage,
    fileFolderLabel,
    gridAssets,
    isEmptyFolder,
    ROOT_DROP_TARGET,
    showBreadcrumb,
    showUploadTile,
} from './media-grid-model';

const asset = (key: string): MediaAsset => ({
    key,
    url: `https://assets.example.com/${key}`,
    size: 0,
    lastModified: '2024-01-01T00:00:00.000Z',
});

const assets = [asset('root.png'), asset('a/one.png'), asset('a/b/two.png')];

describe('gridAssets', () => {
    it('shows only the direct files of the current folder', () => {
        expect(gridAssets(assets, '', null).map((item) => item.key)).toEqual([
            'root.png',
        ]);
        expect(gridAssets(assets, '', 'a').map((item) => item.key)).toEqual([
            'a/one.png',
        ]);
    });

    it('searches across every folder', () => {
        expect(gridAssets(assets, 'O', null).map((item) => item.key)).toEqual([
            'root.png',
            'a/one.png',
            'a/b/two.png',
        ]);
    });
});

describe('showUploadTile', () => {
    it('closes the last page while browsing', () => {
        expect(showUploadTile('', 0, 0)).toBe(true);
        expect(showUploadTile('', 1, 2)).toBe(true);
        expect(showUploadTile('', 0, 2)).toBe(false);
    });

    it('is hidden while searching', () => {
        expect(showUploadTile('logo', 0, 1)).toBe(false);
    });
});

describe('dropTargetId', () => {
    it('uses the folder path, or a reserved id for the root', () => {
        expect(dropTargetId('a/b')).toBe('a/b');
        expect(dropTargetId(null)).toBe(ROOT_DROP_TARGET);
    });
});

describe('isEmptyFolder', () => {
    it('counts files in subfolders too', () => {
        expect(isEmptyFolder(assets, 'a')).toBe(false);
        expect(isEmptyFolder(assets, 'a/b')).toBe(false);
        expect(isEmptyFolder(assets, 'empty')).toBe(true);
    });
});

describe('messages and labels', () => {
    it('names the drop target', () => {
        expect(dropOverlayMessage(null)).toContain('katalogu głównego');
        expect(dropOverlayMessage('brand/logos')).toContain('„brand/logos”');
    });

    it('explains an empty grid', () => {
        expect(emptyGridMessage(null, 'x')).toBe('Nie znaleziono plików.');
        expect(emptyGridMessage('a', '')).toBe('Ten folder jest pusty.');
        expect(emptyGridMessage(null, '')).toBe('Nie ma jeszcze żadnych plików.');
    });

    it('shows where a search result lives', () => {
        expect(fileFolderLabel('brand/logos/a.png')).toBe('brand / logos');
        expect(fileFolderLabel('a.png')).toBe('Katalog główny');
    });
});

describe('showBreadcrumb', () => {
    it('is always shown in manage mode, where it holds "Nowy folder"', () => {
        expect(showBreadcrumb('', null, 0, true)).toBe(true);
    });

    it('in pick mode needs a folder to go to or come back from', () => {
        expect(showBreadcrumb('', null, 0, false)).toBe(false);
        expect(showBreadcrumb('', null, 2, false)).toBe(true);
        expect(showBreadcrumb('', 'a', 0, false)).toBe(true);
    });

    it('is hidden while searching', () => {
        expect(showBreadcrumb('logo', 'a', 2, true)).toBe(false);
    });
});
