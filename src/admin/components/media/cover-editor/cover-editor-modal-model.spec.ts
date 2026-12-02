import {describe, expect, it} from 'vitest';

import {
    clampOffset,
    coverFileName,
    coveredImageSize,
} from '@/admin/components/media/cover-editor/cover-editor-modal-model';

describe('coveredImageSize', () => {
    it('scales a wider-than-frame image up to cover it', () => {
        const size = coveredImageSize(2000, 1000, 1200, 630, 1);

        expect(size.width).toBeCloseTo(1260);
        expect(size.height).toBeCloseTo(630);
    });

    it('scales a taller-than-frame image up to cover it', () => {
        const size = coveredImageSize(1000, 2000, 1200, 630, 1);

        expect(size.width).toBeCloseTo(1200);
        expect(size.height).toBeCloseTo(2400);
    });

    it('multiplies the cover scale by zoom', () => {
        const base = coveredImageSize(1200, 630, 1200, 630, 1);
        const zoomed = coveredImageSize(1200, 630, 1200, 630, 2);

        expect(zoomed.width).toBeCloseTo(base.width * 2);
        expect(zoomed.height).toBeCloseTo(base.height * 2);
    });
});

describe('clampOffset', () => {
    it('keeps an exactly-covering image pinned to the frame', () => {
        expect(clampOffset(50, -50, 1200, 630, 1200, 630)).toEqual({
            offsetX: 0,
            offsetY: 0,
        });
    });

    it('allows panning up to half the overflow on each axis', () => {
        expect(clampOffset(1000, 1000, 1400, 830, 1200, 630)).toEqual({
            offsetX: 100,
            offsetY: 100,
        });
    });

    it('clamps a negative offset the same way', () => {
        expect(clampOffset(-1000, -1000, 1400, 830, 1200, 630)).toEqual({
            offsetX: -100,
            offsetY: -100,
        });
    });
});

describe('coverFileName', () => {
    it('returns a unique png filename', () => {
        expect(coverFileName()).toMatch(/^cover-\d+\.png$/);
    });
});
