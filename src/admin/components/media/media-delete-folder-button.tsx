'use client';

import React, {useActionState, useEffect, useEffectEvent} from 'react';

import {FolderX} from 'lucide-react';

import {
    deleteMediaFolderAction,
    DeleteMediaFolderResult,
} from '@/admin/actions/delete-media-folder-action';
import {Button} from '@/admin/components/button/button';
import {useMediaLibrary} from '@/admin/media/media-library-provider';
import {parentFolder} from '@/services/media/media-path';

type Props = {
    folder: string;
    // Called with the parent folder, to browse back up to it.
    onDeleted: (parent: string | null) => void;
};

// Shown only for an empty folder (no files anywhere below it) — deleting
// it drops its marker and those of its empty subfolders.
export function MediaDeleteFolderButton({folder, onDeleted}: Props) {
    const {removeFolder} = useMediaLibrary();
    const [state, formAction, isPending] = useActionState<
        DeleteMediaFolderResult,
        FormData
    >(deleteMediaFolderAction, {status: undefined});

    const onResultEvent = useEffectEvent((deleted: string) => {
        removeFolder(deleted);
        onDeleted(parentFolder(deleted));
    });

    useEffect(() => {
        if (state.status === 'success') {
            onResultEvent(state.folder);
        }
    }, [state]);

    return (
        <form action={formAction} className="flex items-center gap-2">
            {state.status === 'error' && (
                <span className="text-xs text-rose-700 dark:text-rose-300">
                    {state.error}
                </span>
            )}
            <input type="hidden" name="folder" value={folder} />
            <Button
                variant="secondary"
                size="sm"
                type="submit"
                icon={FolderX}
                loading={isPending}
                className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
                Usuń folder
            </Button>
        </form>
    );
}
