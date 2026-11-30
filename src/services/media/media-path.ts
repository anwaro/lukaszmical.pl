import {MediaAsset} from '@/types/media';

// Folders are the `/`-separated part of a key before its file name — R2 has
// no real directories. A folder created by hand (or emptied by a move or a
// delete) is kept alive by an empty marker object inside it, so it lasts
// until it is deleted on purpose.
export const FOLDER_MARKER = '.keep';

export function folderOf(key: string): string | null {
    const index = key.lastIndexOf('/');
    return index === -1 ? null : key.slice(0, index);
}

export function baseName(key: string): string {
    const index = key.lastIndexOf('/');
    return index === -1 ? key : key.slice(index + 1);
}

export function keyInFolder(key: string, folder: string | null): string {
    return folder ? `${folder}/${baseName(key)}` : baseName(key);
}

export function markerKey(folder: string): string {
    return `${folder}/${FOLDER_MARKER}`;
}

export function isMarkerKey(key: string): boolean {
    return baseName(key) === FOLDER_MARKER;
}

// The folder one level up; null for a top-level folder (and the root).
export function parentFolder(folder: string): string | null {
    return folderOf(folder);
}

// The last segment — what a folder tile and a breadcrumb show.
export function folderName(folder: string): string {
    return baseName(folder);
}

// `a/b/c` -> ['a', 'a/b', 'a/b/c'].
export function folderChain(folder: string | null): string[] {
    if (!folder) {
        return [];
    }
    const segments = folder.split('/');
    return segments.map((_, index) => segments.slice(0, index + 1).join('/'));
}

// True for the folder itself and any folder below it.
export function isWithinFolder(path: string | null, folder: string): boolean {
    return path === folder || Boolean(path?.startsWith(`${folder}/`));
}

// Free text -> a safe folder path: each `/`-separated segment lowercase with
// dashes only, empty segments dropped.
export function sanitizeFolder(input: string): string | null {
    const folder = input
        .split('/')
        .map((segment) =>
            segment
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, ''),
        )
        .filter(Boolean)
        .join('/');
    return folder || null;
}

// Every folder in the library: those holding assets, those kept by a
// marker, and all their ancestors — sorted, so parents come first.
export function allFolders(assets: MediaAsset[], kept: string[] = []): string[] {
    const folders = new Set<string>();
    const paths = [...assets.map((asset) => folderOf(asset.key)), ...kept];
    for (const path of paths) {
        folderChain(path).forEach((folder) => folders.add(folder));
    }
    return Array.from(folders).sort();
}

export function childFolders(folders: string[], parent: string | null): string[] {
    return folders.filter((folder) => parentFolder(folder) === parent);
}

// The newest few assets anywhere under a folder (the thumbnails on its tile)
// and how many it holds in total, subfolders included, for the "+N" counter.
export function folderPreview(
    assets: MediaAsset[],
    folder: string,
    limit = 4,
): {previews: MediaAsset[]; total: number} {
    const inFolder = assets.filter((asset) =>
        isWithinFolder(folderOf(asset.key), folder),
    );
    return {
        previews: [...inFolder]
            .sort((a, b) => b.lastModified.localeCompare(a.lastModified))
            .slice(0, limit),
        total: inFolder.length,
    };
}
