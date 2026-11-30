import {describe, expect, it} from 'vitest';

import {
    fileExtension,
    isAudioAsset,
    isImageAsset,
    isVideoAsset,
    mediaFileKind,
    mediaPreviewKind,
} from './media-file-kind';

const asset = (key: string, contentType?: string) => ({
    key,
    url: `https://img.example.com/${key}`,
    size: 0,
    lastModified: '2024-01-01T00:00:00.000Z',
    contentType,
});

describe('isImageAsset', () => {
    it('is true right after an upload, from its content type', () => {
        expect(isImageAsset(asset('photo.jpg', 'image/jpeg'))).toBe(true);
    });

    it('falls back to the extension once listed, where R2 drops the content type', () => {
        expect(isImageAsset(asset('photo.jpg'))).toBe(true);
        expect(isImageAsset(asset('photo.PNG'))).toBe(true);
    });

    it('is false for a non-image, content type or not', () => {
        expect(isImageAsset(asset('gtr_1.obj', 'text/plain'))).toBe(false);
        expect(isImageAsset(asset('gtr_1.obj'))).toBe(false);
    });
});

describe('isVideoAsset', () => {
    it('is true right after an upload, from its content type', () => {
        expect(isVideoAsset(asset('clip.mp4', 'video/mp4'))).toBe(true);
    });

    it('falls back to the extension once listed, where R2 drops the content type', () => {
        expect(isVideoAsset(asset('clip.webm'))).toBe(true);
        expect(isVideoAsset(asset('song.mp3'))).toBe(false);
    });
});

describe('isAudioAsset', () => {
    it('is true right after an upload, from its content type', () => {
        expect(isAudioAsset(asset('song.mp3', 'audio/mpeg'))).toBe(true);
    });

    it('falls back to the extension once listed, where R2 drops the content type', () => {
        expect(isAudioAsset(asset('song.wav'))).toBe(true);
        expect(isAudioAsset(asset('clip.mp4'))).toBe(false);
    });
});

describe('fileExtension', () => {
    it('reads the lowercase extension from the file name, not the folder', () => {
        expect(fileExtension('projects/car3d/image/gtr_1.OBJ')).toBe('obj');
    });

    it('is empty without a dot', () => {
        expect(fileExtension('projects/car3d/README')).toBe('');
    });
});

describe('mediaPreviewKind', () => {
    it('picks the one kind the preview panel can show inline', () => {
        expect(mediaPreviewKind(asset('photo.jpg', 'image/jpeg'))).toBe('image');
        expect(mediaPreviewKind(asset('clip.mp4', 'video/mp4'))).toBe('video');
        expect(mediaPreviewKind(asset('song.mp3', 'audio/mpeg'))).toBe('audio');
        expect(mediaPreviewKind(asset('gtr_1.obj'))).toBe('other');
    });
});

describe('mediaFileKind', () => {
    it('matches a legacy 3D model uploaded as text/plain by its extension', () => {
        expect(mediaFileKind(asset('gtr_1.obj', 'text/plain')).label).toBe(
            'Model 3D',
        );
    });

    it('matches audio and falls back to a generic kind otherwise', () => {
        expect(mediaFileKind(asset('song.mp3', 'audio/mpeg')).label).toBe('Audio');
        expect(mediaFileKind(asset('data.bin')).label).toBe('Plik');
    });
});
