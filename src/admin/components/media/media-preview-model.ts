import {folderOf} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

export type MediaPreviewPanel = 'details' | 'move' | 'delete';

export type MediaDimensions = {width: number; height: number};

const sizeFormat = new Intl.NumberFormat('pl-PL', {maximumFractionDigits: 1});

export const mediaDateFormat = new Intl.DateTimeFormat('pl-PL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

export function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${sizeFormat.format(bytes / 1024)} KB`;
    }
    return `${sizeFormat.format(bytes / (1024 * 1024))} MB`;
}

// An SVG without width/height can report 0×0 — nothing worth showing.
export function formatDimensions(dimensions: MediaDimensions | null): string {
    if (!dimensions || !dimensions.width || !dimensions.height) {
        return '—';
    }
    return `${dimensions.width} × ${dimensions.height}`;
}

export function mediaDetails(
    asset: MediaAsset,
    dimensions: MediaDimensions | null,
): {label: string; value: string}[] {
    return [
        {label: 'Rozmiar', value: formatFileSize(asset.size)},
        {label: 'Typ', value: asset.contentType || '—'},
        {label: 'Wymiary', value: formatDimensions(dimensions)},
        {
            label: 'Dodano',
            value: mediaDateFormat.format(new Date(asset.lastModified)),
        },
    ];
}

export function mediaFolderLabel(asset: MediaAsset): string {
    return folderOf(asset.key) ?? 'Katalog główny';
}

// The original's size — the rendered <img> may be a resized optimizer copy.
export function loadImageDimensions(url: string): Promise<MediaDimensions> {
    return new Promise((resolve, reject) => {
        const image = new window.Image();
        image.onload = () =>
            resolve({width: image.naturalWidth, height: image.naturalHeight});
        image.onerror = reject;
        image.src = url;
    });
}
