import {beforeEach, describe, expect, it, vi} from 'vitest';

import {R2Client} from '@/services/r2/r2-client';

import {MediaService} from './media-service';

const mockUpload = () =>
    vi.spyOn(R2Client.prototype, 'upload').mockResolvedValue(undefined as never);

describe('MediaService', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
        vi.spyOn(R2Client.prototype, 'publicDomain').mockReturnValue(
            'https://assets.example.com',
        );
    });

    describe('list', () => {
        it('maps R2 objects to media assets, newest first', async () => {
            vi.spyOn(R2Client.prototype, 'list').mockResolvedValue([
                {key: 'a-old.jpg', size: 10, lastModified: new Date('2024-01-01')},
                {key: 'b-new.jpg', size: 20, lastModified: new Date('2024-06-01')},
            ]);

            const {assets} = await new MediaService().list();

            expect(assets.map((asset) => asset.key)).toEqual([
                'b-new.jpg',
                'a-old.jpg',
            ]);
            expect(assets[0].url).toBe('https://assets.example.com/b-new.jpg');
            expect(assets[0].size).toBe(20);
        });

        it('turns markers into folders, not assets', async () => {
            vi.spyOn(R2Client.prototype, 'list').mockResolvedValue([
                {key: 'logos/a.jpg', size: 10, lastModified: new Date('2024-01-01')},
                {key: 'logos/.keep', size: 0, lastModified: new Date('2024-01-01')},
                {
                    key: 'docs/2026/.keep',
                    size: 0,
                    lastModified: new Date('2024-01-01'),
                },
            ]);

            const library = await new MediaService().list();

            expect(library.assets.map((asset) => asset.key)).toEqual([
                'logos/a.jpg',
            ]);
            expect(library.folders).toEqual(['docs/2026', 'logos']);
        });

        it('returns an empty library for an empty bucket', async () => {
            vi.spyOn(R2Client.prototype, 'list').mockResolvedValue([]);

            await expect(new MediaService().list()).resolves.toEqual({
                assets: [],
                folders: [],
            });
        });
    });

    describe('upload', () => {
        it('uploads the file under a generated key and returns its asset', async () => {
            const upload = mockUpload();
            const file = new File(['content'], 'My Photo.JPG', {type: 'image/jpeg'});

            const asset = await new MediaService().upload(file);

            expect(upload).toHaveBeenCalledOnce();
            const [key, buffer, contentType] = upload.mock.calls[0];
            expect(key).toMatch(/^[a-z0-9]+-my-photo\.jpg$/);
            expect(Buffer.isBuffer(buffer)).toBe(true);
            expect(contentType).toBe('image/jpeg');
            expect(asset.key).toBe(key);
            expect(asset.url).toBe(`https://assets.example.com/${key}`);
            expect(asset.contentType).toBe('image/jpeg');
        });

        it('uploads into the given folder', async () => {
            const upload = mockUpload();
            const file = new File(['content'], 'logo.png', {type: 'image/png'});

            const asset = await new MediaService().upload(file, 'brand/logos');

            expect(upload.mock.calls[0][0]).toMatch(
                /^brand\/logos\/[a-z0-9]+-logo\.png$/,
            );
            expect(asset.key).toBe(upload.mock.calls[0][0]);
        });
    });

    describe('remove', () => {
        it('removes a root object by key', async () => {
            const remove = vi
                .spyOn(R2Client.prototype, 'remove')
                .mockResolvedValue(undefined);
            const upload = mockUpload();

            await new MediaService().remove('some-key.jpg');

            expect(remove).toHaveBeenCalledWith(['some-key.jpg']);
            expect(upload).not.toHaveBeenCalled();
        });

        it('keeps the folder the object was in', async () => {
            vi.spyOn(R2Client.prototype, 'remove').mockResolvedValue(undefined);
            const upload = mockUpload();

            await new MediaService().remove('logos/some-key.jpg');

            expect(upload.mock.calls[0][0]).toBe('logos/.keep');
        });
    });

    describe('move', () => {
        it('moves the object under the folder and returns the new asset', async () => {
            const move = vi
                .spyOn(R2Client.prototype, 'move')
                .mockResolvedValue(undefined as never);

            const asset = await new MediaService().move(
                {key: 'some-key.jpg', size: 123, contentType: 'image/jpeg'},
                'brand/logos',
            );

            expect(move).toHaveBeenCalledWith(
                'some-key.jpg',
                'brand/logos/some-key.jpg',
            );
            expect(asset.key).toBe('brand/logos/some-key.jpg');
            expect(asset.url).toBe(
                'https://assets.example.com/brand/logos/some-key.jpg',
            );
            expect(asset.size).toBe(123);
            expect(asset.contentType).toBe('image/jpeg');
        });

        it('moves a nested object back to the root, keeping its folder', async () => {
            const move = vi
                .spyOn(R2Client.prototype, 'move')
                .mockResolvedValue(undefined as never);
            const upload = mockUpload();

            const asset = await new MediaService().move(
                {key: 'logos/some-key.jpg', size: 123},
                null,
            );

            expect(move).toHaveBeenCalledWith('logos/some-key.jpg', 'some-key.jpg');
            expect(upload.mock.calls[0][0]).toBe('logos/.keep');
            expect(asset.key).toBe('some-key.jpg');
        });

        it('does nothing when the key is unchanged', async () => {
            const move = vi
                .spyOn(R2Client.prototype, 'move')
                .mockResolvedValue(undefined as never);

            const asset = await new MediaService().move(
                {key: 'logos/some-key.jpg', size: 123},
                'logos',
            );

            expect(move).not.toHaveBeenCalled();
            expect(asset.key).toBe('logos/some-key.jpg');
        });
    });

    describe('createFolder', () => {
        it('writes an empty marker into the folder', async () => {
            const upload = mockUpload();

            await new MediaService().createFolder('brand/logos');

            const [key, buffer] = upload.mock.calls[0];
            expect(key).toBe('brand/logos/.keep');
            expect(buffer.byteLength).toBe(0);
        });
    });

    describe('removeFolder', () => {
        it('removes the markers of an empty folder and keeps its parent', async () => {
            const list = vi.spyOn(R2Client.prototype, 'list').mockResolvedValue([
                {key: 'brand/logos/.keep', size: 0, lastModified: new Date()},
                {key: 'brand/logos/old/.keep', size: 0, lastModified: new Date()},
            ]);
            const remove = vi
                .spyOn(R2Client.prototype, 'remove')
                .mockResolvedValue(undefined);
            const upload = mockUpload();

            await expect(
                new MediaService().removeFolder('brand/logos'),
            ).resolves.toBe('removed');

            expect(list).toHaveBeenCalledWith('brand/logos/');
            expect(remove).toHaveBeenCalledWith([
                'brand/logos/.keep',
                'brand/logos/old/.keep',
            ]);
            expect(upload.mock.calls[0][0]).toBe('brand/.keep');
        });

        it('refuses a folder that still has files', async () => {
            vi.spyOn(R2Client.prototype, 'list').mockResolvedValue([
                {key: 'logos/.keep', size: 0, lastModified: new Date()},
                {key: 'logos/sub/a.png', size: 10, lastModified: new Date()},
            ]);
            const remove = vi
                .spyOn(R2Client.prototype, 'remove')
                .mockResolvedValue(undefined);

            await expect(new MediaService().removeFolder('logos')).resolves.toBe(
                'not-empty',
            );
            expect(remove).not.toHaveBeenCalled();
        });
    });
});
