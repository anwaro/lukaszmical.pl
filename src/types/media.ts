// One object in the media library — the bucket mirrors it 1:1.
export type MediaAsset = {
    key: string;
    url: string;
    size: number;
    lastModified: string;
    contentType?: string;
};

// The whole library as listed from the bucket: the assets, plus the folders
// kept alive by a marker object (which is not an asset itself).
export type MediaLibrary = {
    assets: MediaAsset[];
    folders: string[];
};
