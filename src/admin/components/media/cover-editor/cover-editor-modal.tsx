'use client';

import React, {useEffect, useRef, useState} from 'react';

import {Button} from '@/admin/components/button/button';
import {
    CoverSize,
    DEFAULT_OVERLAY_OPACITY,
    MAX_OVERLAY_OPACITY,
    MAX_ZOOM,
    MIN_ZOOM,
    clampOffset,
    coverFileName,
    coveredImageSize,
    drawCover,
    exportCoverBlob,
    initialCrop,
} from '@/admin/components/media/cover-editor/cover-editor-modal-model';
import {loadOverlayImage} from '@/admin/components/media/cover-editor/cover-overlay-pattern';
import {useMediaUpload} from '@/admin/components/media/use-media-upload';
import {noticeDangerClassName} from '@/admin/components/notice-class-name';
import {Modal} from '@/admin/components/modal/modal';

const PREVIEW_WIDTH = 600;

type Props = {
    open: boolean;
    sourceUrl: string | null;
    // The exported image's pixel size — e.g. the 1200x630 share size for a
    // project/page, or a square for a case study's icon.
    size: CoverSize;
    title: string;
    onClose: () => void;
    onCreated: (url: string) => void;
};

// Crops a photo picked from the media library to `size` and lets the
// texture overlay (see cover-overlay-pattern.ts) be toggled on top of it;
// "Zastosuj" exports the result and uploads it as a new media asset.
export function CoverEditorModal({
    open,
    sourceUrl,
    size,
    title,
    onClose,
    onCreated,
}: Props) {
    const previewHeight = Math.round(size.height * (PREVIEW_WIDTH / size.width));
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const dragRef = useRef<{x: number; y: number} | null>(null);
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    const [overlayImage, setOverlayImage] = useState<HTMLImageElement | null>(null);
    const [overlayLoadFailed, setOverlayLoadFailed] = useState(false);
    const [crop, setCrop] = useState(initialCrop);
    const [overlayEnabled, setOverlayEnabled] = useState(true);
    const [overlayOpacity, setOverlayOpacity] = useState(DEFAULT_OVERLAY_OPACITY);
    const [exporting, setExporting] = useState(false);
    const [exportError, setExportError] = useState<string | null>(null);
    const {uploading, errors, upload} = useMediaUpload('covers', (asset) => {
        onCreated(asset.url);
        onClose();
    });
    const saving = exporting || uploading.length > 0;
    const error = exportError ?? errors[errors.length - 1] ?? null;

    useEffect(() => {
        if (!sourceUrl) {
            return;
        }
        const loaded = new Image();
        // The library's R2 domain must allow this origin via CORS — without
        // it, the canvas below would be tainted and toBlob() would fail on
        // export.
        loaded.crossOrigin = 'anonymous';
        loaded.onload = () => setImage(loaded);
        loaded.onerror = () => setExportError('Nie udało się wczytać zdjęcia.');
        loaded.src = sourceUrl;
    }, [sourceUrl]);

    useEffect(() => {
        if (!open) {
            return;
        }
        let cancelled = false;
        loadOverlayImage()
            .then((loaded) => {
                if (!cancelled) {
                    setOverlayImage(loaded);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setOverlayLoadFailed(true);
                    setOverlayEnabled(false);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [open]);

    useEffect(() => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx || !image) {
            return;
        }
        drawCover(
            ctx,
            image,
            image.naturalWidth,
            image.naturalHeight,
            crop,
            PREVIEW_WIDTH,
            previewHeight,
            {enabled: overlayEnabled, opacity: overlayOpacity},
            overlayImage,
        );
    }, [image, crop, overlayEnabled, overlayOpacity, overlayImage, previewHeight]);

    const pan = (dx: number, dy: number) => {
        if (!image) {
            return;
        }
        const {width, height} = coveredImageSize(
            image.naturalWidth,
            image.naturalHeight,
            PREVIEW_WIDTH,
            previewHeight,
            crop.zoom,
        );
        setCrop((current) => ({
            ...current,
            ...clampOffset(
                current.offsetX + dx,
                current.offsetY + dy,
                width,
                height,
                PREVIEW_WIDTH,
                previewHeight,
            ),
        }));
    };

    const zoomTo = (zoom: number) => {
        if (!image) {
            setCrop((current) => ({...current, zoom}));
            return;
        }
        const {width, height} = coveredImageSize(
            image.naturalWidth,
            image.naturalHeight,
            PREVIEW_WIDTH,
            previewHeight,
            zoom,
        );
        setCrop((current) => ({
            zoom,
            ...clampOffset(
                current.offsetX,
                current.offsetY,
                width,
                height,
                PREVIEW_WIDTH,
                previewHeight,
            ),
        }));
    };

    const save = async () => {
        if (!image) {
            return;
        }
        setExporting(true);
        setExportError(null);
        try {
            const canvas = document.createElement('canvas');
            canvas.width = size.width;
            canvas.height = size.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                throw new Error('Canvas niedostępny');
            }

            const scale = size.width / PREVIEW_WIDTH;
            drawCover(
                ctx,
                image,
                image.naturalWidth,
                image.naturalHeight,
                {
                    zoom: crop.zoom,
                    offsetX: crop.offsetX * scale,
                    offsetY: crop.offsetY * scale,
                },
                size.width,
                size.height,
                {enabled: overlayEnabled, opacity: overlayOpacity},
                overlayImage,
            );

            const blob = await exportCoverBlob(canvas);
            const name = coverFileName();
            await upload([new File([blob], name, {type: 'image/png'})]);
        } catch (caught) {
            setExportError(
                caught instanceof Error ? caught.message : String(caught),
            );
        } finally {
            setExporting(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={title}>
            <div className="flex flex-col items-center gap-4">
                <canvas
                    ref={canvasRef}
                    width={PREVIEW_WIDTH}
                    height={previewHeight}
                    className="max-w-full cursor-grab touch-none rounded-lg border border-slate-200 active:cursor-grabbing dark:border-slate-800"
                    onPointerDown={(event) => {
                        dragRef.current = {x: event.clientX, y: event.clientY};
                        event.currentTarget.setPointerCapture(event.pointerId);
                    }}
                    onPointerMove={(event) => {
                        const start = dragRef.current;
                        if (!start) {
                            return;
                        }
                        // The canvas's CSS size can be smaller than its
                        // PREVIEW_WIDTH backing resolution (e.g. inside this
                        // modal's width) — scale the pointer delta back into
                        // that resolution so the drag tracks the cursor.
                        const scale =
                            PREVIEW_WIDTH /
                            event.currentTarget.getBoundingClientRect().width;
                        pan(
                            (event.clientX - start.x) * scale,
                            (event.clientY - start.y) * scale,
                        );
                        dragRef.current = {x: event.clientX, y: event.clientY};
                    }}
                    onPointerUp={() => {
                        dragRef.current = null;
                    }}
                />

                <label className="flex w-full items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                    Przybliżenie
                    <input
                        type="range"
                        min={MIN_ZOOM}
                        max={MAX_ZOOM}
                        step={0.01}
                        value={crop.zoom}
                        onChange={(event) => zoomTo(Number(event.target.value))}
                        className="flex-1 accent-blue-600"
                    />
                </label>

                <label className="flex w-full items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <input
                        type="checkbox"
                        checked={overlayEnabled}
                        disabled={overlayLoadFailed}
                        onChange={(event) => setOverlayEnabled(event.target.checked)}
                        className="accent-blue-600"
                    />
                    Nałóż teksturę
                </label>

                {overlayLoadFailed && (
                    <p className={noticeDangerClassName('w-full')}>
                        Nie udało się wczytać tekstury.
                    </p>
                )}

                {overlayEnabled && (
                    <label className="flex w-full items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                        Krycie tekstury
                        <input
                            type="range"
                            min={0}
                            max={MAX_OVERLAY_OPACITY}
                            step={0.01}
                            value={overlayOpacity}
                            onChange={(event) =>
                                setOverlayOpacity(Number(event.target.value))
                            }
                            className="flex-1 accent-blue-600"
                        />
                    </label>
                )}

                {error && <p className={noticeDangerClassName('w-full')}>{error}</p>}

                <div className="flex w-full justify-end gap-2">
                    <Button variant="secondary" onClick={onClose}>
                        Anuluj
                    </Button>
                    <Button onClick={save} loading={saving} disabled={!image}>
                        Zastosuj
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
