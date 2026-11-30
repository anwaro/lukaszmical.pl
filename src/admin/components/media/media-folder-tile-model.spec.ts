import {describe, expect, it} from 'vitest';

import {
    folderHiddenCount,
    folderMosaicClassName,
    folderMosaicItemClassName,
} from './media-folder-tile-model';

describe('folderMosaicClassName', () => {
    it('picks columns by the number of thumbnails', () => {
        expect(folderMosaicClassName(1)).toContain('grid-cols-1');
        expect(folderMosaicClassName(2)).toContain('grid-cols-2');
        expect(folderMosaicClassName(2)).not.toContain('grid-rows-2');
        expect(folderMosaicClassName(3)).toContain('grid-rows-2');
        expect(folderMosaicClassName(4)).toContain('grid-rows-2');
    });
});

describe('folderMosaicItemClassName', () => {
    it('spans the first of three thumbnails over both rows', () => {
        expect(folderMosaicItemClassName(3, 0)).toContain('row-span-2');
        expect(folderMosaicItemClassName(3, 1)).not.toContain('row-span-2');
        expect(folderMosaicItemClassName(4, 0)).not.toContain('row-span-2');
    });
});

describe('folderHiddenCount', () => {
    it('is zero while every file fits in the mosaic', () => {
        expect(folderHiddenCount(0)).toBe(0);
        expect(folderHiddenCount(4)).toBe(0);
    });

    it('counts the covered thumbnail and the files beyond it', () => {
        expect(folderHiddenCount(5)).toBe(2);
        expect(folderHiddenCount(9)).toBe(6);
    });
});
