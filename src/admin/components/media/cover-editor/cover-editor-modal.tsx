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
import {noticeDangerClassName} from '@/admin/components/notice-class-name';
import {Modal} from '@/admin/components/modal/modal';
import {uploadMediaAction} from '@/admin/actions/upload-media-action';
import {useMediaLibrary} from '@/admin/media/media-library-provider';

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
    const {addAsset} = useMediaLibrary();
    const previewHeight = Math.round(size.height * (PREVIEW_WIDTH / size.width));
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const dragRef = useRef<{x: number; y: number} | null>(null);
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    const [overlayImage, setOverlayImage] = useState<HTMLImageElement | null>(
        null,
    );
    const [crop, setCrop] = useState(initialCrop);
    const [overlayEnabled, setOverlayEnabled] = useState(true);
    const [overlayOpacity, setOverlayOpacity] = useState(DEFAULT_OVERLAY_OPACITY);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!sourceUrl) {
            return;
        }
        const loaded = new Image();
        // The library's R2 domain allows this origin via CORS (see
        // scripts/r2-set-cors.ts) — without it, the canvas below would be
        // tainted and toBlob() would fail on export.
        loaded.crossOrigin = 'anonymous';
        loaded.onload = () => setImage(loaded);
        loaded.src = sourceUrl;
    }, [sourceUrl]);

    useEffect(() => {
        let cancelled = false;
        loadOverlayImage()
            .then((loaded) => {
                if (!cancelled) {
                    setOverlayImage(loaded);
                }
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, []);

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

    const save = async () => {
        if (!image) {
            return;
        }
        setSaving(true);
        setError(null);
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
            const form = new FormData();
            form.append('file', new File([blob], name, {type: 'image/png'}), name);
            form.append('folder', 'covers');

            const result = await uploadMediaAction({status: undefined}, form);
            if (result.status === 'success') {
                addAsset(result.asset);
                onCreated(result.asset.url);
                onClose();
            } else if (result.status === 'error') {
                setError(result.error);
            }
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : String(caught));
        } finally {
            setSaving(false);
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
                        pan(event.clientX - start.x, event.clientY - start.y);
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
                        onChange={(event) =>
                            setCrop((current) => ({
                                ...current,
                                zoom: Number(event.target.value),
                            }))
                        }
                        className="flex-1 accent-blue-600"
                    />
                </label>

                <label className="flex w-full items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <input
                        type="checkbox"
                        checked={overlayEnabled}
                        onChange={(event) => setOverlayEnabled(event.target.checked)}
                        className="accent-blue-600"
                    />
                    Nałóż teksturę
                </label>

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
