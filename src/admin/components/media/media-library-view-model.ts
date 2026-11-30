// Immutable add/remove on the set of asset keys being moved, for setState.
export function withMovingKey(keys: ReadonlySet<string>, key: string) {
    return new Set(keys).add(key);
}

export function withoutMovingKey(keys: ReadonlySet<string>, key: string) {
    const next = new Set(keys);
    next.delete(key);
    return next;
}

// What the library page shows, kept in the URL (`?folder=a/b&file=a/b/c.png`)
// so a refresh (or a shared link) opens the same folder and preview.
export type MediaLibraryLocation = {
    folder: string | null;
    file: string | null;
};

type SearchParamsLike = {get: (name: string) => string | null};

export function readMediaLocation(params: SearchParamsLike): MediaLibraryLocation {
    return {
        folder: params.get('folder') || null,
        file: params.get('file') || null,
    };
}

export function mediaLocationHref(
    pathname: string,
    {folder, file}: MediaLibraryLocation,
): string {
    const params = new URLSearchParams();
    if (folder) {
        params.set('folder', folder);
    }
    if (file) {
        params.set('file', file);
    }
    const search = params.toString();
    return search ? `${pathname}?${search}` : pathname;
}

// The file named in the URL — null once it's gone (deleted, or a stale link).
export function findAsset<T extends {key: string}>(
    assets: T[],
    key: string | null,
): T | null {
    return key === null ? null : (assets.find((asset) => asset.key === key) ?? null);
}
