// A linen/canvas-weave overlay, tiled over the cover and alpha-blended on
// top at a user-controlled opacity — the same way this kind of pattern PNG
// (a black weave on transparent background) is normally applied.
export const OVERLAY_IMAGE_SRC = '/textures/cover-overlay.png';

// Fetched once per page session and reused across every editor instance.
let overlayImagePromise: Promise<HTMLImageElement> | null = null;

export function loadOverlayImage(): Promise<HTMLImageElement> {
    if (!overlayImagePromise) {
        overlayImagePromise = new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error('Nie udało się wczytać tekstury'));
            image.src = OVERLAY_IMAGE_SRC;
        });
    }
    return overlayImagePromise;
}

export function drawCoverOverlay(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    opacity: number,
    overlayImage: CanvasImageSource | null,
): void {
    if (!overlayImage) {
        return;
    }
    const pattern = ctx.createPattern(overlayImage, 'repeat');
    if (!pattern) {
        return;
    }

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
}
