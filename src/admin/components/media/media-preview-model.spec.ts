import {describe, expect, it} from 'vitest';

import {MediaAsset} from '@/types/media';

import {
    formatDimensions,
    formatFileSize,
    mediaDetails,
    mediaFolderLabel,
} from './media-preview-model';

const asset = (key: string): MediaAsset => ({
    key,
    url: `https://assets.example.com/${key}`,
    size: 49_357,
    lastModified: '2026-11-12T10:00:00.000Z',
    contentType: 'image/png',
});

describe('formatFileSize', () => {
    it('picks the unit by magnitude', () => {
        expect(formatFileSize(512)).toBe('512 B');
        expect(formatFileSize(49_357)).toBe('48,2 KB');
        expect(formatFileSize(3 * 1024 * 1024)).toBe('3 MB');
    });
});

describe('formatDimensions', () => {
    it('shows width × height', () => {
        expect(formatDimensions({width: 512, height: 256})).toBe('512 × 256');
    });

    it('shows a dash when unknown or zero', () => {
        expect(formatDimensions(null)).toBe('—');
        expect(formatDimensions({width: 0, height: 0})).toBe('—');
    });
});

describe('mediaDetails', () => {
    it('lists size, type, dimensions and date', () => {
        expect(mediaDetails(asset('a.png'), null).map((item) => item.label)).toEqual(
            ['Rozmiar', 'Typ', 'Wymiary', 'Dodano'],
        );
    });
});

describe('mediaFolderLabel', () => {
    it('names the folder or the root', () => {
        expect(mediaFolderLabel(asset('logos/a.png'))).toBe('logos');
        expect(mediaFolderLabel(asset('a.png'))).toBe('Katalog główny');
    });
});
