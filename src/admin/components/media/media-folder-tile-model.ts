import {clsx} from 'clsx';

// How many thumbnails a folder tile shows at most (a 2×2 mosaic).
export const FOLDER_PREVIEW_LIMIT = 4;

export function mediaFolderTileClassName(isDragOver: boolean): string {
    return clsx(
        'flex flex-col items-center rounded-lg',
        'border border-slate-200 bg-white p-1.5 text-center',
        'hover:border-slate-300 hover:bg-slate-50',
        'dark:border-slate-800 dark:bg-slate-900',
        'dark:hover:border-slate-600 dark:hover:bg-slate-800',
        isDragOver &&
            'border-blue-500 bg-blue-50 dark:border-blue-500 dark:bg-blue-500/10',
    );
}

// The mosaic always fills the whole thumbnail: 1 image full, 2 side by side,
// 3 with the first spanning the left column, 4 as a 2×2 grid.
export function folderMosaicClassName(count: number): string {
    return clsx(
        'relative grid h-20 w-full gap-0.5 overflow-hidden rounded-lg',
        count === 1 && 'grid-cols-1',
        count === 2 && 'grid-cols-2',
        count >= 3 && 'grid-cols-2 grid-rows-2',
    );
}

export function folderMosaicItemClassName(count: number, index: number): string {
    return clsx(
        'pointer-events-none size-full min-h-0 object-cover',
        count === 3 && index === 0 && 'row-span-2',
    );
}

// Files not visible in the mosaic: the counter covers the last thumbnail,
// so it counts that one too. Zero means no counter.
export function folderHiddenCount(total: number): number {
    return total > FOLDER_PREVIEW_LIMIT ? total - (FOLDER_PREVIEW_LIMIT - 1) : 0;
}
