'use server';

import {updateTag} from 'next/cache';
import {z} from 'zod';

import {sanitizeFolder} from '@/services/media/media-path';
import {MediaService} from '@/services/media/media-service';
import {MEDIA_TAG} from '@/services/media/media-store';
import {auth} from '@/utils/auth/auth';

export type CreateMediaFolderResult =
    | {status: undefined}
    | {status: 'error'; error: string}
    | {status: 'success'; folder: string};

const createMediaFolderSchema = z.object({
    parent: z.string(),
    name: z.string(),
});

// The form sends the `parent` folder (empty for the root) and the new
// folder's `name`; the folder is kept by an empty marker object.
export const createMediaFolderAction = async (
    _prevState: CreateMediaFolderResult,
    form: FormData,
): Promise<CreateMediaFolderResult> => {
    await auth();

    const parsed = createMediaFolderSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) {
        return {status: 'error', error: 'Nieprawidłowe żądanie'};
    }
    const name = sanitizeFolder(parsed.data.name.replace(/\//g, ' '));
    if (!name) {
        return {status: 'error', error: 'Podaj nazwę folderu'};
    }
    const parent = sanitizeFolder(parsed.data.parent);
    const folder = parent ? `${parent}/${name}` : name;

    try {
        await new MediaService().createFolder(folder);
    } catch (error) {
        return {
            status: 'error',
            error: error instanceof Error ? error.message : String(error),
        };
    }

    updateTag(MEDIA_TAG);
    return {status: 'success', folder};
};
