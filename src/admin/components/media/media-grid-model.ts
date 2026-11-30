import {clsx} from 'clsx';

import {folderOf, folderPreview} from '@/services/media/media-path';
import {MediaAsset} from '@/types/media';

// The drop-target id for "back to the root" — distinct from every real
// folder path, which `sanitizeFolder` never produces (it strips `_`).
export const ROOT_DROP_TARGET = '_root_';

export function dropTargetId(folder: string | null): string {
    return folder ?? ROOT_DROP_TARGET;
}

// A search looks across every folder; with no query, the grid is scoped
// to the current one (folders are navigated, not filtered by typing).
export function gridAssets(
    assets: MediaAsset[],
    query: string,
    folder: string | null,
): MediaAsset[] {
    const needle = query.toLowerCase();
    return assets.filter((asset) => {
        if (!asset.key.toLowerCase().includes(needle)) {
            return false;
        }
        return query !== '' || folderOf(asset.key) === folder;
    });
}

// No files anywhere below it — only then can the folder be deleted.
export function isEmptyFolder(assets: MediaAsset[], folder: string): boolean {
    return folderPreview(assets, folder, 0).total === 0;
}

// The "add file" tile closes the list: shown while browsing (not while
// searching — an upload goes to the current folder), on the last page only.
export function showUploadTile(query: string, page: number, pageCount: number) {
    return !query && page >= pageCount - 1;
}

export function emptyGridMessage(folder: string | null, query: string): string {
    if (query) {
        return 'Nie znaleziono plików.';
    }
    return folder === null
        ? 'Nie ma jeszcze żadnych plików.'
        : 'Ten folder jest pusty.';
}

export function dropOverlayMessage(folder: string | null): string {
    return folder === null
        ? 'Upuść pliki, aby dodać je do katalogu głównego'
        : `Upuść pliki, aby dodać je do folderu „${folder}”`;
}

// The line under a search result's name: where the file lives.
export function fileFolderLabel(key: string): string {
    return folderOf(key)?.split('/').join(' / ') ?? 'Katalog główny';
}

export function mediaBreadcrumbItemClassName(
    isCurrent: boolean,
    isDragOver: boolean,
): string {
    return clsx(
        'flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium',
        isCurrent
            ? 'cursor-default text-slate-900 dark:text-white'
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200',
        isDragOver &&
            'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300',
    );
}

// "Nowy folder" at the end of the breadcrumb: a crumb in the accent colour.
export function mediaNewFolderClassName(): string {
    return clsx(
        'flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium',
        'text-blue-600 hover:bg-blue-50 hover:text-blue-700',
        'dark:text-blue-400 dark:hover:bg-blue-500/10 dark:hover:text-blue-300',
    );
}

// The breadcrumb row: always in manage mode (it holds "Nowy folder"),
// otherwise only once there's somewhere to go; hidden while searching.
export function showBreadcrumb(
    query: string,
    folder: string | null,
    folderCount: number,
    canManage: boolean,
): boolean {
    return !query && (canManage || folder !== null || folderCount > 0);
}

export function mediaUploadTileClassName(): string {
    return clsx(
        'relative flex min-h-29 flex-col items-center justify-center gap-1 rounded-lg',
        'border border-dashed border-slate-300 p-1.5 text-center',
        'text-xs font-medium text-slate-500',
        'hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700',
        'dark:border-slate-700 dark:text-slate-400',
        'dark:hover:border-blue-500 dark:hover:bg-blue-500/10 dark:hover:text-blue-300',
        'cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2',
        'has-focus-visible:outline-blue-500',
    );
}
