'use server';

import {updateTag} from 'next/cache';
import {z} from 'zod';

import {sanitizeFolder} from '@/services/media/media-path';
import {MediaService} from '@/services/media/media-service';
import {MEDIA_TAG} from '@/services/media/media-store';
import {auth} from '@/utils/auth/auth';

export type DeleteMediaFolderResult =
    | {status: undefined}
    | {status: 'error'; error: string}
    | {status: 'success'; folder: string};

const deleteMediaFolderSchema = z.object({
    folder: z.string(),
});

// Only an empty folder is deleted — files have to be moved out (or deleted,
// which checks their usages) first.
export const deleteMediaFolderAction = async (
    _prevState: DeleteMediaFolderResult,
    form: FormData,
): Promise<DeleteMediaFolderResult> => {
    await auth();

    const parsed = deleteMediaFolderSchema.safeParse(Object.fromEntries(form));
    const folder = parsed.success ? sanitizeFolder(parsed.data.folder) : null;
    if (!folder) {
        return {status: 'error', error: 'Nieprawidłowe żądanie'};
    }

    try {
        const result = await new MediaService().removeFolder(folder);
        if (result === 'not-empty') {
            return {
                status: 'error',
                error: 'Folder nie jest pusty, najpierw przenieś lub usuń pliki',
            };
        }
    } catch (error) {
        return {
            status: 'error',
            error: error instanceof Error ? error.message : String(error),
        };
    }

    updateTag(MEDIA_TAG);
    return {status: 'success', folder};
};
