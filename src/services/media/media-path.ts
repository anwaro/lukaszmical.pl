import {MediaAsset} from '@/types/media';

// Folders are just a `/`-prefixed segment of the key — R2 has no real
// directories, so nothing persists once its last asset moves out.
export function folderOf(key: string): string | null {
    const index = key.indexOf('/');
    return index === -1 ? null : key.slice(0, index);
}

export function baseName(key: string): string {
    const index = key.indexOf('/');
    return index === -1 ? key : key.slice(index + 1);
}

export function keyInFolder(key: string, folder: string | null): string {
    return folder ? `${folder}/${baseName(key)}` : baseName(key);
}

// Free text -> a single safe path segment (lowercase, dashes only).
export function sanitizeFolder(input: string): string | null {
    const folder = input
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return folder || null;
}

export function distinctFolders(assets: MediaAsset[]): string[] {
    return Array.from(
        new Set(
            assets
                .map((asset) => folderOf(asset.key))
                .filter((folder): folder is string => folder !== null),
        ),
    ).sort();
}

// The newest few assets of a folder (the thumbnails on its tile) and how
// many it holds in total, for the "+N" counter.
export function folderPreview(
    assets: MediaAsset[],
    folder: string,
    limit = 4,
): {previews: MediaAsset[]; total: number} {
    const inFolder = assets.filter((asset) => folderOf(asset.key) === folder);
    return {
        previews: [...inFolder]
            .sort((a, b) => b.lastModified.localeCompare(a.lastModified))
            .slice(0, limit),
        total: inFolder.length,
    };
}
