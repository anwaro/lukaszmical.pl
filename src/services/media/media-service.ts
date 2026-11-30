import {
    folderOf,
    isMarkerKey,
    keyInFolder,
    markerKey,
    parentFolder,
} from '@/services/media/media-path';
import {R2Client} from '@/services/r2/r2-client';
import {MediaAsset, MediaLibrary} from '@/types/media';

function fileName(name: string): string {
    const prefix = (Math.random() + 1).toString(36).substring(7);

    return [
        prefix,
        name
            .toLowerCase()
            .replace(/ /g, '-')
            .replace(/[^\-.a-z0-9]/g, ''),
    ].join('-');
}

// The media library: the bucket mirrored 1:1, folders as key prefixes.
export class MediaService {
    private r2 = new R2Client();

    async list(): Promise<MediaLibrary> {
        const objects = await this.r2.list();
        const domain = this.r2.publicDomain();

        const folders = objects
            .filter((object) => isMarkerKey(object.key))
            .map((object) => folderOf(object.key))
            .filter((folder): folder is string => folder !== null)
            .sort();

        const assets = objects
            .filter((object) => !isMarkerKey(object.key))
            .map((object) => ({
                key: object.key,
                url: `${domain}/${object.key}`,
                size: object.size,
                lastModified: object.lastModified.toISOString(),
            }))
            .sort((a, b) => b.lastModified.localeCompare(a.lastModified));

        return {assets, folders};
    }

    async upload(file: File, folder: string | null = null): Promise<MediaAsset> {
        const key = keyInFolder(fileName(file.name), folder);
        const buffer = Buffer.from(await file.arrayBuffer());
        await this.r2.upload(key, buffer, file.type);

        return {
            key,
            url: `${this.r2.publicDomain()}/${key}`,
            size: buffer.byteLength,
            lastModified: new Date().toISOString(),
            contentType: file.type,
        };
    }

    // The folder it was in stays, even if this was its last file.
    async remove(key: string): Promise<void> {
        await this.r2.remove([key]);
        await this.keepFolder(folderOf(key));
    }

    // `folder` is the target: null moves the asset back to the bucket root.
    async move(
        asset: Pick<MediaAsset, 'key' | 'size' | 'contentType'>,
        folder: string | null,
    ): Promise<MediaAsset> {
        const key = keyInFolder(asset.key, folder);
        if (key !== asset.key) {
            await this.r2.move(asset.key, key);
            await this.keepFolder(folderOf(asset.key));
        }

        return {
            key,
            url: `${this.r2.publicDomain()}/${key}`,
            size: asset.size,
            lastModified: new Date().toISOString(),
            contentType: asset.contentType,
        };
    }

    async createFolder(folder: string): Promise<void> {
        await this.keepFolder(folder);
    }

    // Only an empty folder goes: no files anywhere below it, just markers
    // (its own and its empty subfolders'). Its parent stays.
    async removeFolder(folder: string): Promise<'removed' | 'not-empty'> {
        const objects = await this.r2.list(`${folder}/`);
        if (objects.some((object) => !isMarkerKey(object.key))) {
            return 'not-empty';
        }
        await this.r2.remove(objects.map((object) => object.key));
        await this.keepFolder(parentFolder(folder));
        return 'removed';
    }

    // An empty marker object, so the folder survives without any files.
    private async keepFolder(folder: string | null): Promise<void> {
        if (folder) {
            await this.r2.upload(markerKey(folder), Buffer.alloc(0), 'text/plain');
        }
    }
}
