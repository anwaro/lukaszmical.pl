'use client';

import {useState} from 'react';

import {uploadMediaAction} from '@/admin/actions/upload-media-action';
import {useMediaLibrary} from '@/admin/media/media-library-provider';
import {MediaAsset} from '@/types/media';

// The file types the upload action accepts, for the file input.
export const MEDIA_ACCEPT =
    'image/jpeg,image/png,image/webp,image/gif,image/svg+xml';

export type MediaUploading = {id: string; name: string};

let nextUploadId = 0;

// Uploads files into `folder`, each on its own: while one is on its way it's
// listed in `uploading` (a spinner tile); a failure lands in `errors`, the
// rest go on. Each finished asset is added to the shared library.
export function useMediaUpload(
    folder: string | null,
    onUploaded?: (asset: MediaAsset) => void,
) {
    const {addAsset} = useMediaLibrary();
    const [uploading, setUploading] = useState<MediaUploading[]>([]);
    const [errors, setErrors] = useState<string[]>([]);

    const uploadOne = async (file: File) => {
        const id = `upload-${nextUploadId++}`;
        setUploading((current) => [...current, {id, name: file.name}]);
        const form = new FormData();
        form.append('file', file, file.name);
        form.append('folder', folder ?? '');
        try {
            const result = await uploadMediaAction({status: undefined}, form);
            if (result.status === 'success') {
                addAsset(result.asset);
                onUploaded?.(result.asset);
            } else if (result.status === 'error') {
                setErrors((current) => [
                    ...current,
                    `${file.name}: ${result.error}`,
                ]);
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            setErrors((current) => [...current, `${file.name}: ${message}`]);
        } finally {
            setUploading((current) => current.filter((item) => item.id !== id));
        }
    };

    const upload = async (files: File[]) => {
        setErrors([]);
        await Promise.all(files.map(uploadOne));
    };

    return {uploading, errors, upload};
}
