import {drawCoverOverlay} from '@/admin/components/media/cover-editor/cover-overlay-pattern';

import {shareImageSize} from '@/config';

export type CoverSize = {width: number; height: number};

// The standard social-share size (also used by src/app/opengraph-image.tsx)
// — for a project's cover or a page's share image.
export const SHARE_SIZE: CoverSize = shareImageSize;
// A case study's icon is rendered square (see ProductIcon in site-parts.tsx);
// 1200px keeps it as sharp as the share size at its largest display size.
export const SQUARE_SIZE: CoverSize = {width: 1200, height: 1200};

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3;
export const DEFAULT_OVERLAY_OPACITY = 0.6;
export const MAX_OVERLAY_OPACITY = 1;

export type CoverCrop = {
    zoom: number;
    offsetX: number;
    offsetY: number;
};

export type CoverOverlay = {
    enabled: boolean;
    opacity: number;
};

export const initialCrop: CoverCrop = {zoom: MIN_ZOOM, offsetX: 0, offsetY: 0};

// The size an image is drawn at to cover a `frameWidth`x`frameHeight` frame
// at the given zoom, preserving its aspect ratio.
export function coveredImageSize(
    naturalWidth: number,
    naturalHeight: number,
    frameWidth: number,
    frameHeight: number,
    zoom: number,
): {width: number; height: number} {
    const coverScale = Math.max(
        frameWidth / naturalWidth,
        frameHeight / naturalHeight,
    );
    const scale = coverScale * zoom;
    return {width: naturalWidth * scale, height: naturalHeight * scale};
}

// Keeps the image covering the frame: an offset can't be dragged far enough
// to reveal empty space past its edge.
export function clampOffset(
    offsetX: number,
    offsetY: number,
    imageWidth: number,
    imageHeight: number,
    frameWidth: number,
    frameHeight: number,
): {offsetX: number; offsetY: number} {
    const maxX = Math.max(0, (imageWidth - frameWidth) / 2);
    const maxY = Math.max(0, (imageHeight - frameHeight) / 2);
    return {
        // `|| 0` turns a clamped -0 into 0 — same position, tidier value.
        offsetX: Math.min(maxX, Math.max(-maxX, offsetX)) || 0,
        offsetY: Math.min(maxY, Math.max(-maxY, offsetY)) || 0,
    };
}

export function coverFileName(): string {
    return `cover-${Date.now()}.png`;
}

// Draws `image` into `ctx`'s frame (frameWidth x frameHeight), centered and
// panned by `crop`'s offset, then the texture overlay on top if enabled.
// Called both for the live preview and, at full resolution, for the export.
export function drawCover(
    ctx: CanvasRenderingContext2D,
    image: CanvasImageSource,
    naturalWidth: number,
    naturalHeight: number,
    crop: CoverCrop,
    frameWidth: number,
    frameHeight: number,
    overlay: CoverOverlay,
    overlayImage: CanvasImageSource | null,
): void {
    const {width, height} = coveredImageSize(
        naturalWidth,
        naturalHeight,
        frameWidth,
        frameHeight,
        crop.zoom,
    );
    const x = (frameWidth - width) / 2 + crop.offsetX;
    const y = (frameHeight - height) / 2 + crop.offsetY;

    ctx.clearRect(0, 0, frameWidth, frameHeight);
    ctx.drawImage(image, x, y, width, height);
    if (overlay.enabled) {
        drawCoverOverlay(
            ctx,
            frameWidth,
            frameHeight,
            overlay.opacity,
            overlayImage,
        );
    }
}

export function exportCoverBlob(canvas: HTMLCanvasElement): Promise<Blob> {
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) {
                resolve(blob);
            } else {
                reject(new Error('Nie udało się wyeksportować okładki'));
            }
        }, 'image/png');
    });
}
